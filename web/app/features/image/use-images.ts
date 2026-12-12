import { useCallback, useEffect, useRef, useState } from 'react';
import { track } from '#/features/analytics/index.ts';
import {
  canvasSupportsWebp,
  type EncodeSettings,
  encodeFormat,
  encodeImage,
} from './canvas.ts';
import { DEFAULT_QUALITY, REENCODE_DEBOUNCE_MS } from './core/constants.ts';
import { errorCode, type ImageErrorCode } from './core/errors.ts';
import { type OutputFormat, outputMatchesSource } from './core/filename.ts';
import { inspectImageFile, type LoadOutcome } from './load-file.ts';
import { revokeAll, revokeUrl, trackUrl } from './object-url.ts';
import { claimProcessed, encodeProcessedKey } from './processed-report.ts';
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
  readonly format?: OutputFormat;
  readonly url?: string;
  readonly blob?: Blob;
  readonly bytes?: number;
  readonly width?: number;
  readonly height?: number;
  readonly errorCode?: ImageErrorCode;
};

type ReadyPatch = {
  readonly format: OutputFormat;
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
  const [webpSupported, setWebpSupported] = useState(true);
  const tokenRef = useRef(0);
  const generationRef = useRef(0);
  const liveRef = useRef(new Set<string>());
  const reportedRef = useRef(new Set<string>());

  useEffect(() => {
    const live = liveRef.current;
    return () => {
      tokenRef.current += 1;
      generationRef.current += 1;
      revokeAll(live);
    };
  }, []);

  useEffect(() => {
    const supported = canvasSupportsWebp();
    setWebpSupported(supported);
    if (supported) return;
    setSettings((current) =>
      current.format === 'webp' ? { ...current, format: 'jpeg' } : current,
    );
  }, []);

  useEffect(() => {
    setResults((prev) => markAllProcessing(prev));
    const token = tokenRef.current + 1;
    tokenRef.current = token;
    const timer = window.setTimeout(() => {
      void encodeAll(
        sources,
        settings,
        token,
        tokenRef,
        liveRef.current,
        reportedRef.current,
        setResults,
      );
    }, REENCODE_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [sources, settings]);

  const addFiles = useCallback(async (list: Iterable<File>) => {
    const files = [...list];
    const batch = await readIncoming(
      files,
      generationRef.current,
      () => generationRef.current,
      liveRef.current,
    );
    if (!batch) return;
    if (batch.sources.length > 0) {
      appendSources(batch.sources, setSources, setSelectedId);
    }
    if (batch.failures.length > 0) setErrors(batch.failures);
  }, []);

  const clear = useCallback(() => {
    generationRef.current += 1;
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
    webpSupported,
    patchSettings,
    errors,
    dismissErrors,
    addFiles,
    clear,
  };
}

async function readIncoming(
  list: Iterable<File>,
  generation: number,
  currentGeneration: () => number,
  live: Set<string>,
): Promise<{ sources: SourceImage[]; failures: string[] } | null> {
  const loaded: SourceImage[] = [];
  const failures: string[] = [];
  for (const file of list) {
    if (currentGeneration() !== generation) break;
    const outcome = await inspectImageFile(file);
    if (currentGeneration() !== generation) break;
    pushOutcome(file, outcome, loaded, failures, live);
  }
  if (currentGeneration() === generation) {
    return { sources: loaded, failures };
  }
  for (const source of loaded) revokeUrl(source.url, live);
  return null;
}

function pushOutcome(
  file: File,
  outcome: LoadOutcome,
  loaded: SourceImage[],
  failures: string[],
  live: Set<string>,
): void {
  if (!outcome.ok) {
    failures.push(failureLine(file.name, outcome.code));
    return;
  }
  loaded.push(toSource(file, outcome.width, outcome.height, live));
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
  reported: Set<string>,
  setResults: (
    value: (prev: Record<string, EncodeResult>) => Record<string, EncodeResult>,
  ) => void,
): Promise<void> {
  const effective = { ...settings, format: encodeFormat(settings.format) };
  for (const source of sources) {
    if (token !== tokenRef.current) return;
    setResults((prev) => markProcessing(prev, source.id));
    await encodeOne(
      source,
      effective,
      token,
      tokenRef,
      live,
      reported,
      setResults,
    );
  }
}

async function encodeOne(
  source: SourceImage,
  settings: EncodeSettings,
  token: number,
  tokenRef: { current: number },
  live: Set<string>,
  reported: Set<string>,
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
      format: settings.format,
      url,
      blob: encoded.blob,
      bytes: encoded.blob.size,
      width: encoded.width,
      height: encoded.height,
    };
    setResults((prev) => commitReady(prev, source.id, ready, live));
    reportEncode(source, settings, reported);
  } catch (caught) {
    if (token !== tokenRef.current) return;
    setResults((prev) => commitError(prev, source.id, errorCode(caught), live));
  }
}

function reportEncode(
  source: SourceImage,
  settings: EncodeSettings,
  reported: Set<string>,
): void {
  if (!claimProcessed(reported, encodeProcessedKey(source.id, settings)))
    return;
  track('tool_processed', {
    tool: 'image',
    action: outputMatchesSource(source.blob.type, settings.format)
      ? 'compress'
      : 'convert',
  });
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
      format: current?.format,
      url: current?.url,
      blob: current?.blob,
      bytes: current?.bytes,
      width: current?.width,
      height: current?.height,
    },
  };
}

function markAllProcessing(
  prev: Record<string, EncodeResult>,
): Record<string, EncodeResult> {
  let changed = false;
  const next: Record<string, EncodeResult> = { ...prev };
  for (const id of Object.keys(prev)) {
    const current = prev[id];
    if (current?.status !== 'ready') continue;
    changed = true;
    next[id] = { ...current, status: 'processing' };
  }
  return changed ? next : prev;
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
