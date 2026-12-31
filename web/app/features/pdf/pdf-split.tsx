import { useEffect, useRef, useState } from 'react';
import { Button } from '#/components/ui/button.tsx';
import { Field, FieldLabel } from '#/components/ui/field.tsx';
import { Input } from '#/components/ui/input.tsx';
import { track } from '#/features/analytics/index.ts';
import { releaseSavedFiles, saveFile } from '#/lib/save-file.ts';
import { pdfFileError } from './core/accept.ts';
import { pdfLibPageCount } from './core/pdf-lib.ts';
import { parsePageRanges, splitFileName } from './core/ranges.ts';
import { splitPdfBytes } from './core/split.ts';
import { pdfText } from './text.ts';

export function PdfSplitTool() {
  const [name, setName] = useState<string | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [ranges, setRanges] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [fileName, setFileName] = useState('split.pdf');
  const [notice, setNotice] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const loadId = useRef(0);
  const splitId = useRef(0);
  useEffect(() => {
    track('tool_opened', { tool: 'pdf' });
    return () => releaseSavedFiles();
  }, []);
  return (
    <div className="flex flex-col gap-4">
      <input
        ref={input}
        className="sr-only"
        type="file"
        accept="application/pdf,.pdf"
        aria-hidden="true"
        tabIndex={-1}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (file)
            void loadPdf(
              file,
              loadId,
              splitId,
              setLoading,
              setName,
              setBytes,
              setPageCount,
              setRanges,
              setResult,
              setNotice,
              setError,
            );
        }}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => input.current?.click()}
      >
        {name ? pdfText.replaceFile : pdfText.chooseFiles}
      </Button>
      {name ? (
        <p className="truncate">
          {name}，{pdfText.pageCount.replace('{count}', String(pageCount))}
        </p>
      ) : null}
      {loading ? <p>{pdfText.reading}</p> : null}
      {bytes ? (
        <>
          <Field>
            <FieldLabel htmlFor="pdf-split-ranges">{pdfText.ranges}</FieldLabel>
            <Input
              id="pdf-split-ranges"
              placeholder={pdfText.rangesHint}
              disabled={loading}
              value={ranges}
              onChange={(event) => {
                splitId.current += 1;
                setRanges(event.currentTarget.value);
                setResult(null);
                setNotice(null);
              }}
            />
          </Field>
          <Button
            type="button"
            variant={result ? 'outline' : 'default'}
            disabled={busy || loading}
            onClick={() =>
              void splitCurrent(
                bytes,
                name ?? 'split.pdf',
                pageCount,
                ranges,
                splitId,
                setError,
                setNotice,
                setBusy,
                setResult,
                setFileName,
              )
            }
          >
            {pdfText.split}
          </Button>
        </>
      ) : null}
      {result ? (
        <Button
          type="button"
          onClick={() =>
            void saveFile(result, fileName).then(
              (saved) =>
                saved &&
                track('tool_downloaded', { tool: 'pdf', kind: 'split' }),
            )
          }
        >
          {pdfText.download}
        </Button>
      ) : null}
      {notice ? <p className="text-sm">{notice}</p> : null}
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
    </div>
  );
}

async function loadPdf(
  file: File,
  loadId: { current: number },
  splitId: { current: number },
  setLoading: (loading: boolean) => void,
  setName: (name: string | null) => void,
  setBytes: (bytes: Uint8Array | null) => void,
  setPageCount: (count: number) => void,
  setRanges: (ranges: string) => void,
  setResult: (blob: Blob | null) => void,
  setNotice: (message: string | null) => void,
  setError: (message: string | null) => void,
) {
  const problem = pdfFileError(file);
  if (problem) {
    loadId.current += 1;
    setLoading(false);
    return setError(pdfText.errors[problem]);
  }
  const id = loadId.current + 1;
  loadId.current = id;
  splitId.current += 1;
  setLoading(true);
  try {
    const next = new Uint8Array(await file.arrayBuffer());
    const count = await pdfLibPageCount(next);
    if (id !== loadId.current) return;
    splitId.current += 1;
    setName(file.name);
    setBytes(next);
    setPageCount(count);
    setRanges('');
    setNotice(null);
    setResult(null);
    setError(null);
  } catch {
    if (id === loadId.current) setError(pdfText.errors.damaged);
  } finally {
    if (id === loadId.current) setLoading(false);
  }
}

async function splitCurrent(
  bytes: Uint8Array,
  sourceName: string,
  pageCount: number,
  ranges: string,
  splitId: { current: number },
  setError: (message: string | null) => void,
  setNotice: (message: string | null) => void,
  setBusy: (busy: boolean) => void,
  setResult: (blob: Blob | null) => void,
  setFileName: (name: string) => void,
) {
  const parsed = parsePageRanges(ranges, pageCount);
  if (!parsed.ok) return setError(pdfText.errors[parsed.reason]);
  const id = splitId.current;
  setBusy(true);
  try {
    const next = await splitPdfBytes(bytes, parsed.pages);
    if (id !== splitId.current) return;
    setResult(new Blob([Uint8Array.from(next)], { type: 'application/pdf' }));
    setFileName(splitFileName(sourceName, parsed.pages));
    track('tool_processed', { tool: 'pdf', action: 'split' });
    setNotice(parsed.repeated ? pdfText.repeated : null);
    setError(null);
  } catch {
    if (id === splitId.current) setError(pdfText.errors.split);
  } finally {
    setBusy(false);
  }
}
