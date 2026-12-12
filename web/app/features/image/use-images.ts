import { useCallback, useEffect, useRef, useState } from 'react';
import { type EncodeSettings, encodeImage } from './canvas.ts';
import { DEFAULT_QUALITY, REENCODE_DEBOUNCE_MS } from './core/constants.ts';
import { errorCode, type ImageErrorCode } from './core/errors.ts';
import { inspectImageFile } from './load-file.ts';
import { revokeAll, revokeUrl, trackUrl } from './object-url.ts';
import { imageText } from './text.ts';

export type SourceImage = {
  readonly id: string;
  readonly fileName: string;
  readonly blob: Blob;
  readonly bytes: number;
  readonly width: number;
  readonly height: number;
  readonly url: string;
};

export type EncodeResult = {
  readonly status: 'processing' | 'ready' | 'error';
  readonly url?: string;
  readonly blob?: Blob;
  readonly bytes?: number;
  readonly width?: number;
  readonly height?: number;
  readonly errorCode?: ImageErrorCode;
};

type ReadyPatch = {
  readonly url: string;
  readonly blob: Blob;
  readonly bytes: number;
  readonly width: number;
  readonly height: number;
};

export const initialSettings: EncodeSettings = {
  format: 'webp',
  quality: DEFAULT_QUALITY,
  maxWidth: null,
  maxHeight: null,
  keepAspect: true,
};

export function useImageBatch() {
  const [sources, setSources] = useState<SourceImage[]>([]);
  const [results, setResults] = useState<Record<string, EncodeResult>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [settings, setSettings] = useState<EncodeSettings>(initialSettings);
  const [errors, setErrors] = useState<readonly string[]>([]);
  const tokenRef = useRef(0);
  const liveRef = useRef(new Set<string>());

  useEffect(() => {
    const live = liveRef.current;
    return () => {
      tokenRef.current += 1;
      revokeAll(live);
    };
  }, []);

  useEffect(() => {
    const token = tokenRef.current + 1;
    tokenRef.current = token;
    const timer = window.setTimeout(() => {
      void encodeAll(
        sources,
        settings,
        token,
        tokenRef,
        liveRef.current,
        setResults,
      );
    }, REENCODE_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [sources, settings]);

  const addFiles = useCallback(async (list: Iterable<File>) => {
    const loaded: SourceImage[] = [];
    const failures: string[] = [];
    for (const file of list) {
      const outcome = await inspectImageFile(file);
      if (!outcome.ok) {
        failures.push(failureLine(file.name, outcome.code));
        continue;
      }
      loaded.push(
        toSource(file, outcome.width, outcome.height, liveRef.current),
      );
    }
    if (loaded.length > 0) appendSources(loaded, setSources, setSelectedId);
    if (failures.length > 0) setErrors(failures);
  }, []);

  const clear = useCallback(() => {
    tokenRef.current += 1;
    revokeAll(liveRef.current);
    setSources([]);
    setResults({});
    setSelectedId(null);
  }, []);

  const patchSettings = useCallback((partial: Partial<EncodeSettings>) => {
    setSettings((current) => ({ ...current, ...partial }));
  }, []);

  const dismissErrors = useCallback(() => setErrors([]), []);

  return {
    sources,
    results,
    selectedId,
    setSelectedId,
    settings,
    patchSettings,
    errors,
    dismissErrors,
    addFiles,
    clear,
  };
}

function appendSources(
  loaded: readonly SourceImage[],
  setSources: (value: (prev: SourceImage[]) => SourceImage[]) => void,
  setSelectedId: (value: (current: string | null) => string | null) => void,
): void {
  const first = loaded[0];
  setSources((prev) => [...prev, ...loaded]);
  if (!first) return;
  setSelectedId((current) => current ?? first.id);
}

function toSource(
  file: File,
  width: number,
  height: number,
  live: Set<string>,
): SourceImage {
  const fileName = file.name.trim() || imageText.pastedName;
  return {
    id: crypto.randomUUID(),
    fileName,
    blob: file,
    bytes: file.size,
    width,
    height,
    url: trackUrl(file, live),
  };
}

function failureLine(name: string, code: ImageErrorCode): string {
  const label = name.trim() || imageText.pastedName;
  return imageText.errorLine(label, imageText.errors[code]);
}

async function encodeAll(
  sources: readonly SourceImage[],
  settings: EncodeSettings,
  token: number,
  tokenRef: { current: number },
  live: Set<string>,
  setResults: (
    value: (prev: Record<string, EncodeResult>) => Record<string, EncodeResult>,
  ) => void,
): Promise<void> {
  for (const source of sources) {
    if (token !== tokenRef.current) return;
    setResults((prev) => markProcessing(prev, source.id));
    await encodeOne(source, settings, token, tokenRef, live, setResults);
  }
}

async function encodeOne(
  source: SourceImage,
  settings: EncodeSettings,
  token: number,
  tokenRef: { current: number },
  live: Set<string>,
  setResults: (
    value: (prev: Record<string, EncodeResult>) => Record<string, EncodeResult>,
  ) => void,
): Promise<void> {
  try {
    const encoded = await encodeImage(source.blob, settings);
    const url = trackUrl(encoded.blob, live);
    if (token !== tokenRef.current) {
      revokeUrl(url, live);
      return;
    }
    const ready: ReadyPatch = {
      url,
      blob: encoded.blob,
      bytes: encoded.blob.size,
      width: encoded.width,
      height: encoded.height,
    };
    setResults((prev) => commitReady(prev, source.id, ready, live));
  } catch (caught) {
    if (token !== tokenRef.current) return;
    setResults((prev) => commitError(prev, source.id, errorCode(caught), live));
  }
}

function markProcessing(
  prev: Record<string, EncodeResult>,
  id: string,
): Record<string, EncodeResult> {
  const current = prev[id];
  return {
    ...prev,
    [id]: {
      status: 'processing',
      url: current?.url,
      blob: current?.blob,
      bytes: current?.bytes,
      width: current?.width,
      height: current?.height,
    },
  };
}

function commitReady(
  prev: Record<string, EncodeResult>,
  id: string,
  ready: ReadyPatch,
  live: Set<string>,
): Record<string, EncodeResult> {
  const current = prev[id];
  if (current?.url !== ready.url) revokeUrl(current?.url, live);
  return { ...prev, [id]: { status: 'ready', ...ready } };
}

function commitError(
  prev: Record<string, EncodeResult>,
  id: string,
  code: ImageErrorCode,
  live: Set<string>,
): Record<string, EncodeResult> {
  revokeUrl(prev[id]?.url, live);
  return { ...prev, [id]: { status: 'error', errorCode: code } };
}
