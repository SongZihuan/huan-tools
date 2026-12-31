import { useEffect, useRef, useState } from 'react';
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
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => track('tool_opened', { tool: 'pdf' }), []);
  return (
    <div className="flex flex-col gap-4">
      <input
        ref={input}
        className="sr-only"
        type="file"
        accept="application/pdf,.pdf"
        multiple
        aria-label={pdfText.chooseFiles}
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = '';
          if (files.length > 0)
            void addPdfFiles(files, items, setItems, setError);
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
                setItems((current) => moveItem(current, index, -1))
              }
            >
              {pdfText.moveUp}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={index === items.length - 1}
              onClick={() => setItems((current) => moveItem(current, index, 1))}
            >
              {pdfText.moveDown}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() =>
                setItems((current) =>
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
        <Button type="button" onClick={() => void mergeItems(items, setError)}>
          {pdfText.merge}
        </Button>
      ) : null}
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
    </div>
  );
}
async function addPdfFiles(
  files: readonly File[],
  items: readonly PdfItem[],
  setItems: (items: PdfItem[]) => void,
  setError: (message: string | null) => void,
) {
  const next = [...items];
  setError(null);
  for (const file of files) {
    const problem = pdfFileError(file);
    if (problem) {
      setError(pdfText.errors[problem]);
      continue;
    }
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      next.push({
        id: `${file.name}-${file.size}-${next.length}`,
        name: file.name,
        bytes,
      });
    } catch {
      setError(pdfText.errors.damaged);
    }
  }
  setItems(next);
}

async function mergeItems(
  items: readonly PdfItem[],
  setError: (message: string | null) => void,
) {
  if (items.length < 2) {
    setError(pdfText.errors['need-more']);
    return;
  }
  try {
    const bytes = await mergePdfBytes(items.map((item) => item.bytes));
    downloadPdf(
      new Blob([Uint8Array.from(bytes)], { type: 'application/pdf' }),
    );
    track('tool_processed', { tool: 'pdf', action: 'merge' });
    track('tool_downloaded', { tool: 'pdf', kind: 'single' });
    setError(null);
  } catch {
    setError(pdfText.errors.merge);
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

function downloadPdf(blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const anchor = Object.assign(document.createElement('a'), {
    href: url,
    download: 'merged.pdf',
  });
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
