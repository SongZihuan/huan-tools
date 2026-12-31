import { type SetStateAction, useEffect, useRef, useState } from 'react';
import { Button } from '#/components/ui/button.tsx';
import { track } from '#/features/analytics/index.ts';
import { pdfFileError } from './core/accept.ts';
import { mergePdfBytes } from './core/merge.ts';
import { pdfText } from './text.ts';

type PdfItem = {
  readonly id: string;
  readonly name: string;
  readonly bytes: Uint8Array;
};

export function PdfTool() {
  const [items, setItems] = useState<PdfItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [merged, setMerged] = useState<Blob | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const mergeId = useRef(0);
  useEffect(() => track('tool_opened', { tool: 'pdf' }), []);
  function replaceItems(update: SetStateAction<PdfItem[]>) {
    mergeId.current += 1;
    setItems(update);
    setMerged(null);
  }
  return (
    <div className="flex flex-col gap-4">
      <input
        ref={input}
        className="sr-only"
        type="file"
        accept="application/pdf,.pdf"
        multiple
        aria-hidden="true"
        tabIndex={-1}
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = '';
          if (files.length > 0) void addPdfFiles(files, replaceItems, setError);
        }}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => input.current?.click()}
      >
        {items.length === 0 ? pdfText.chooseFiles : pdfText.addFiles}
      </Button>
      <ul className="flex flex-col gap-2">
        {items.map((item, index) => (
          <li key={item.id} className="flex flex-wrap items-center gap-2">
            <span className="min-w-0 flex-1 truncate">{item.name}</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={index === 0}
              onClick={() =>
                replaceItems((current) => moveItem(current, index, -1))
              }
            >
              {pdfText.moveUp}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={index === items.length - 1}
              onClick={() =>
                replaceItems((current) => moveItem(current, index, 1))
              }
            >
              {pdfText.moveDown}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() =>
                replaceItems((current) =>
                  current.filter((entry) => entry.id !== item.id),
                )
              }
            >
              {pdfText.remove}
            </Button>
          </li>
        ))}
      </ul>
      {items.length > 0 ? (
        <Button
          type="button"
          variant={merged ? 'outline' : 'default'}
          disabled={busy}
          onClick={() =>
            void mergeItems(items, setError, setBusy, setMerged, mergeId)
          }
        >
          {pdfText.merge}
        </Button>
      ) : null}
      {merged ? (
        <Button
          type="button"
          onClick={() =>
            void savePdf(merged).then(
              (saved) =>
                saved &&
                track('tool_downloaded', { tool: 'pdf', kind: 'single' }),
            )
          }
        >
          {pdfText.download}
        </Button>
      ) : null}
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
    </div>
  );
}

async function addPdfFiles(
  files: readonly File[],
  setItems: (update: SetStateAction<PdfItem[]>) => void,
  setError: (message: string | null) => void,
) {
  const added: PdfItem[] = [];
  setError(null);
  if (files.some((file) => pdfFileError(file) === null)) {
    setItems((current) => current);
  }
  for (const file of files) {
    const problem = pdfFileError(file);
    if (problem) {
      setError(pdfText.errors[problem]);
      continue;
    }
    try {
      added.push({
        id: crypto.randomUUID(),
        name: file.name,
        bytes: new Uint8Array(await file.arrayBuffer()),
      });
    } catch {
      setError(pdfText.errors.damaged);
    }
  }
  if (added.length > 0) setItems((current) => [...current, ...added]);
}

async function mergeItems(
  items: readonly PdfItem[],
  setError: (message: string | null) => void,
  setBusy: (busy: boolean) => void,
  setMerged: (blob: Blob | null) => void,
  mergeId: { current: number },
) {
  if (items.length < 2) return setError(pdfText.errors['need-more']);
  const id = mergeId.current;
  setBusy(true);
  try {
    const bytes = await mergePdfBytes(items.map((item) => item.bytes));
    if (id !== mergeId.current) return;
    setMerged(new Blob([Uint8Array.from(bytes)], { type: 'application/pdf' }));
    track('tool_processed', { tool: 'pdf', action: 'merge' });
    setError(null);
  } catch {
    if (id === mergeId.current) setError(pdfText.errors.merge);
  } finally {
    setBusy(false);
  }
}

export function moveItem<T>(
  items: readonly T[],
  index: number,
  delta: -1 | 1,
): T[] {
  const next = index + delta;
  if (next < 0 || next >= items.length) return [...items];
  const copy = [...items];
  const current = copy[index];
  const swap = copy[next];
  if (current === undefined || swap === undefined) return copy;
  copy[index] = swap;
  copy[next] = current;
  return copy;
}

async function savePdf(blob: Blob): Promise<boolean> {
  const file = new File([blob], 'merged.pdf', { type: 'application/pdf' });
  if (navigator.canShare?.({ files: [file] }) && navigator.share) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return false;
    }
  }
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), {
    href: url,
    download: 'merged.pdf',
  }).click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  return true;
}
