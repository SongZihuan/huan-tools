import { useEffect, useState } from 'react';
import { Button } from '#/components/ui/button.tsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog.tsx';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '#/components/ui/tabs.tsx';
import { BatchList } from './batch-list.tsx';
import { CompareView } from './compare-view.tsx';
import {
  type OutputFormat,
  outputFileName,
  uniqueNames,
} from './core/filename.ts';
import { zipStore } from './core/zip.ts';
import { downloadBlob, downloadBytes, releaseDownloads } from './download.ts';
import { DropZone } from './drop-zone.tsx';
import { EncodeControls } from './encode-controls.tsx';
import { FaviconPanel } from './favicon-panel.tsx';
import { ResultStats } from './result-stats.tsx';
import { type SampleKind, sampleBlob } from './samples.ts';
import { imageText } from './text.ts';
import {
  type EncodeResult,
  type SourceImage,
  useImageBatch,
} from './use-images.ts';

export function ImageTool() {
  const batch = useImageBatch();
  const [dragging, setDragging] = useState(false);
  const selected =
    batch.sources.find((source) => source.id === batch.selectedId) ?? null;
  const selectedResult = selected ? batch.results[selected.id] : undefined;
  usePasteFiles(batch.addFiles);
  useFileDrop(batch.addFiles, setDragging);
  useEffect(() => releaseDownloads, []);

  return (
    <div className="flex flex-col gap-6">
      <DropZone
        compact={batch.sources.length > 0}
        dragging={dragging}
        onFiles={(files) => void batch.addFiles(files)}
        onSample={(kind) => void addSample(kind, batch.addFiles)}
      />
      {batch.sources.length > 0 ? (
        <Tabs defaultValue="encode">
          <TabsList>
            <TabsTrigger value="encode">{imageText.tabEncode}</TabsTrigger>
            <TabsTrigger value="favicon">{imageText.tabFavicon}</TabsTrigger>
          </TabsList>
          <TabsContent value="encode" className="flex flex-col gap-6">
            <BatchList
              sources={batch.sources}
              results={batch.results}
              selectedId={selected?.id ?? null}
              onSelect={batch.setSelectedId}
              onDownload={(id) =>
                downloadOne(
                  batch.sources,
                  batch.results,
                  id,
                  batch.settings.format,
                )
              }
            />
            <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
              <EncodeControls
                settings={batch.settings}
                onChange={batch.patchSettings}
              />
              <div className="flex min-w-0 flex-col gap-4">
                {selected ? (
                  <ResultStats
                    source={selected}
                    result={selectedResult}
                    format={batch.settings.format}
                  />
                ) : null}
                {selected && selectedResult?.url ? (
                  <CompareView
                    beforeUrl={selected.url}
                    afterUrl={selectedResult.url}
                  />
                ) : null}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                disabled={!canDownload(selectedResult)}
                onClick={() => {
                  if (!selected) return;
                  downloadOne(
                    batch.sources,
                    batch.results,
                    selected.id,
                    batch.settings.format,
                  );
                }}
              >
                {imageText.downloadCurrent}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={!readyToPack(batch.sources, batch.results)}
                onClick={() =>
                  void downloadArchive(
                    batch.sources,
                    batch.results,
                    batch.settings.format,
                  )
                }
              >
                {imageText.downloadAll}
              </Button>
              <Button type="button" variant="outline" onClick={batch.clear}>
                {imageText.clear}
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="favicon">
            <FaviconPanel source={selected} />
          </TabsContent>
        </Tabs>
      ) : null}
      <ErrorDialog errors={batch.errors} onClose={batch.dismissErrors} />
    </div>
  );
}

function usePasteFiles(
  addFiles: (files: readonly File[]) => Promise<void>,
): void {
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      if (isTextField(event.target)) return;
      const files = clipboardFiles(event.clipboardData);
      if (files.length === 0) return;
      event.preventDefault();
      void addFiles(files);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [addFiles]);
}

function useFileDrop(
  addFiles: (files: FileList) => Promise<void>,
  setDragging: (dragging: boolean) => void,
): void {
  useEffect(() => {
    let depth = 0;
    const stop = () => {
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
    const onDragOver = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
    };
    const onDragEnter = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      depth += 1;
      setDragging(true);
    };
    const onDragLeave = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      depth -= 1;
      if (depth > 0) return;
      depth = 0;
      setDragging(false);
    };
    const onDrop = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      depth = 0;
      setDragging(false);
      const files = event.dataTransfer?.files;
      if (files && files.length > 0) void addFiles(files);
    };
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return stop;
  }, [addFiles, setDragging]);
}

function carriesFiles(event: DragEvent): boolean {
  return event.dataTransfer?.types.includes('Files') ?? false;
}

function isTextField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';
}

function clipboardFiles(data: DataTransfer | null): File[] {
  if (!data) return [];
  const fromItems: File[] = [];
  for (const item of data.items) {
    if (item.kind !== 'file') continue;
    const file = item.getAsFile();
    if (file) fromItems.push(file);
  }
  if (fromItems.length > 0) return fromItems;
  return [...data.files];
}

async function addSample(
  kind: SampleKind,
  addFiles: (files: readonly File[]) => Promise<void>,
): Promise<void> {
  const blob = await sampleBlob(kind);
  const name =
    kind === 'geometry'
      ? imageText.sampleGeometryFile
      : imageText.sampleCardFile;
  await addFiles([new File([blob], name, { type: 'image/png' })]);
}

function canDownload(result: EncodeResult | undefined): boolean {
  return result?.status === 'ready' && result.blob != null;
}

function readyToPack(
  sources: readonly SourceImage[],
  results: Record<string, EncodeResult>,
): boolean {
  if (sources.length === 0) return false;
  return (
    sources.every((source) => {
      const status = results[source.id]?.status;
      return status === 'ready' || status === 'error';
    }) && sources.some((source) => results[source.id]?.status === 'ready')
  );
}

function downloadOne(
  sources: readonly SourceImage[],
  results: Record<string, EncodeResult>,
  id: string,
  format: OutputFormat,
): void {
  const source = sources.find((item) => item.id === id);
  const result = source ? results[source.id] : undefined;
  if (!source || !result?.blob || result.status !== 'ready') return;
  downloadBlob(result.blob, outputFileName(source.fileName, format));
}

async function downloadArchive(
  sources: readonly SourceImage[],
  results: Record<string, EncodeResult>,
  format: OutputFormat,
): Promise<void> {
  const entries: { name: string; data: Uint8Array }[] = [];
  for (const source of sources) {
    const result = results[source.id];
    if (result?.status !== 'ready' || !result.blob) continue;
    entries.push({
      name: outputFileName(source.fileName, format),
      data: new Uint8Array(await result.blob.arrayBuffer()),
    });
  }
  if (entries.length === 0) return;
  const names = uniqueNames(entries.map((entry) => entry.name));
  const zipped = zipStore(
    entries.map((entry, index) => ({
      name: names[index] ?? entry.name,
      data: entry.data,
    })),
  );
  downloadBytes(zipped, imageText.archiveName, 'application/zip');
}

function ErrorDialog({
  errors,
  onClose,
}: {
  errors: readonly string[];
  onClose: () => void;
}) {
  return (
    <Dialog
      open={errors.length > 0}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{imageText.errorTitle}</DialogTitle>
          <DialogDescription className="whitespace-pre-line">
            {errors.join('\n')}
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
