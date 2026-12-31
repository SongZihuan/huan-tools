import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '#/components/ui/button.tsx';
import { track } from '#/features/analytics/index.ts';
import { buildFaviconAssets, type FaviconAsset } from './canvas.ts';
import { errorCode } from './core/errors.ts';
import { uniqueNames } from './core/filename.ts';
import { zipStore } from './core/zip.ts';
import { downloadBytes } from './download.ts';
import { runPackDownload } from './pack-download.ts';
import { imageText } from './text.ts';
import type { SourceImage } from './use-images.ts';

export type FaviconEntry = {
  readonly files: readonly FaviconAsset[];
  readonly busy: boolean;
  readonly error: string | null;
};

/** 生成结果按图片 id 留在父组件，切换标签不会丢掉。列表只存字节，不创建对象 URL。 */
export function useFaviconCache(sourceIds: readonly string[]): {
  entries: Record<string, FaviconEntry>;
  save: (id: string, entry: FaviconEntry) => void;
} {
  const [entries, setEntries] = useState<Record<string, FaviconEntry>>({});
  const key = sourceIds.join('\0');
  const idsRef = useRef(sourceIds);
  idsRef.current = sourceIds;
  useEffect(() => {
    const live = new Set(key.split('\0').filter((id) => id.length > 0));
    setEntries((prev) => dropMissing(prev, live));
  }, [key]);
  const save = useCallback((id: string, entry: FaviconEntry) => {
    setEntries((prev) => {
      if (!idsRef.current.includes(id)) return prev;
      return { ...prev, [id]: entry };
    });
  }, []);
  return { entries, save };
}

export function FaviconPanel({
  source,
  entry,
  onEntry,
}: {
  source: SourceImage | null;
  entry: FaviconEntry | undefined;
  onEntry: (id: string, entry: FaviconEntry) => void;
}) {
  const files = entry?.files ?? [];
  const busy = entry?.busy ?? false;
  const error = entry?.error ?? null;
  const packingRef = useRef(false);
  const [packing, setPacking] = useState(false);
  const [packError, setPackError] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <p className="text-muted-foreground text-sm">{imageText.faviconSizes}</p>
      {source ? null : (
        <p className="text-muted-foreground text-sm">{imageText.needsImage}</p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={!source || busy}
          onClick={() => {
            if (!source) return;
            void generate(source, files, onEntry);
          }}
        >
          {busy ? imageText.faviconWorking : imageText.faviconGenerate}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={files.length === 0 || packing}
          onClick={() =>
            void runPackDownload(
              packingRef,
              setPacking,
              setPackError,
              () => downloadArchive(files),
              imageText.packFailed,
            )
          }
        >
          {packing ? imageText.packing : imageText.faviconPack}
        </Button>
      </div>
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      {packError ? (
        <p role="alert" className="text-destructive text-sm">
          {packError}
        </p>
      ) : null}
      <ul className="flex flex-col gap-2">
        {files.map((file) => (
          <li
            key={file.name}
            className="flex items-center justify-between gap-3"
          >
            <span className="truncate text-sm">{file.name}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                downloadBytes(file.bytes, file.name, file.mime);
                track('tool_downloaded', { tool: 'image', kind: 'single' });
              }}
            >
              {imageText.download}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function generate(
  source: SourceImage,
  current: readonly FaviconAsset[],
  onEntry: (id: string, entry: FaviconEntry) => void,
): Promise<void> {
  const id = source.id;
  onEntry(id, { files: current, busy: true, error: null });
  try {
    const assets = await buildFaviconAssets(source.blob);
    onEntry(id, { files: assets, busy: false, error: null });
    track('tool_processed', { tool: 'image', action: 'favicon' });
  } catch (caught) {
    onEntry(id, {
      files: [],
      busy: false,
      error: imageText.errors[errorCode(caught)],
    });
  }
}

function dropMissing(
  prev: Record<string, FaviconEntry>,
  live: ReadonlySet<string>,
): Record<string, FaviconEntry> {
  const ids = Object.keys(prev);
  if (ids.every((id) => live.has(id))) return prev;
  const next: Record<string, FaviconEntry> = {};
  for (const id of ids) {
    if (!live.has(id)) continue;
    const entry = prev[id];
    if (entry) next[id] = entry;
  }
  return next;
}

function downloadArchive(files: readonly FaviconAsset[]): void {
  const names = uniqueNames(files.map((file) => file.name));
  const zipped = zipStore(
    files.map((file, index) => ({
      name: names[index] ?? file.name,
      data: file.bytes,
    })),
  );
  downloadBytes(zipped, imageText.faviconArchive, 'application/zip');
  track('tool_downloaded', { tool: 'image', kind: 'zip' });
}
