import { useRef, useState } from 'react';
import { Button } from '#/components/ui/button.tsx';
import { buildFaviconAssets, type FaviconAsset } from './canvas.ts';
import { errorCode } from './core/errors.ts';
import { uniqueNames } from './core/filename.ts';
import { zipStore } from './core/zip.ts';
import { downloadBytes } from './download.ts';
import { imageText } from './text.ts';
import type { SourceImage } from './use-images.ts';

export function FaviconPanel({ source }: { source: SourceImage | null }) {
  const [files, setFiles] = useState<readonly FaviconAsset[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [boundId, setBoundId] = useState(source?.id);
  const requestId = useRef(source?.id);
  requestId.current = source?.id;
  if (source?.id !== boundId) {
    setBoundId(source?.id);
    setFiles([]);
    setError(null);
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted-foreground text-sm">{imageText.faviconSizes}</p>
      {source ? null : <p className="text-base">{imageText.faviconEmpty}</p>}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={!source || busy}
          onClick={() => {
            if (!source) return;
            void generate(source, requestId, setFiles, setBusy, setError);
          }}
        >
          {busy ? imageText.faviconWorking : imageText.faviconGenerate}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={files.length === 0}
          onClick={() => downloadArchive(files)}
        >
          {imageText.faviconPack}
        </Button>
      </div>
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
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
              onClick={() => downloadBytes(file.bytes, file.name, file.mime)}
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
  requestId: { current: string | undefined },
  setFiles: (files: readonly FaviconAsset[]) => void,
  setBusy: (busy: boolean) => void,
  setError: (error: string | null) => void,
): Promise<void> {
  const id = source.id;
  setBusy(true);
  setError(null);
  try {
    const assets = await buildFaviconAssets(source.blob);
    if (requestId.current !== id) return;
    setFiles(assets);
  } catch (caught) {
    if (requestId.current !== id) return;
    setFiles([]);
    setError(imageText.errors[errorCode(caught)]);
  } finally {
    if (requestId.current === id) setBusy(false);
  }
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
}
