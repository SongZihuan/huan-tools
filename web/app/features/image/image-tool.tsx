import { type ReactNode, useEffect, useState } from 'react';
import { Link } from 'react-router';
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
import { track } from '#/features/analytics/index.ts';
import { BatchList } from './batch-list.tsx';
import type { EncodeSettings } from './canvas.ts';
import { CompareView } from './compare-view.tsx';
import { outputFileName, uniqueNames } from './core/filename.ts';
import { zipStore } from './core/zip.ts';
import { downloadBlob, downloadBytes, releaseDownloads } from './download.ts';
import { AddImageButton, DropZone } from './drop-zone.tsx';
import { EncodeControls } from './encode-controls.tsx';
import {
  type FaviconEntry,
  FaviconPanel,
  useFaviconCache,
} from './favicon-panel.tsx';
import { usePackDownload } from './pack-download.ts';
import { ResultStats } from './result-stats.tsx';
import { type SampleKind, sampleBlob } from './samples.ts';
import { imageText } from './text.ts';
import {
  type EncodeResult,
  type SourceImage,
  useImageBatch,
} from './use-images.ts';

export type ImagePanel = 'compress' | 'convert' | 'favicon';

export function ImageTool({
  panel = 'compress',
  panelHref,
  onPanelChange = () => {},
}: {
  panel?: ImagePanel;
  panelHref?: (panel: ImagePanel) => string;
  onPanelChange?: (panel: ImagePanel) => void;
}) {
  const batch = useImageBatch();
  const favicons = useFaviconCache(batch.sources.map((source) => source.id));
  const [dragging, setDragging] = useState(false);
  const selected =
    batch.sources.find((source) => source.id === batch.selectedId) ?? null;
  const selectedResult = selected ? batch.results[selected.id] : undefined;
  usePasteFiles(batch.addFiles);
  useFileDrop(batch.addFiles, setDragging);
  useEffect(() => releaseDownloads, []);
  useEffect(() => {
    track('tool_opened', { tool: 'image' });
  }, []);

  return (
    <div className="flex flex-col gap-6">
      {batch.sources.length > 0 ? (
        <div className="flex justify-end">
          <AddImageButton onFiles={(files) => void batch.addFiles(files)} />
        </div>
      ) : null}
      <BatchList
        sources={batch.sources}
        results={batch.results}
        selectedId={selected?.id ?? null}
        onSelect={batch.setSelectedId}
        onDownload={(id) => downloadOne(batch.sources, batch.results, id)}
      />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
        <PreviewStage
          source={selected}
          result={selectedResult}
          dragging={dragging}
          onFiles={(files) => void batch.addFiles(files)}
          onSample={(kind) => void addSample(kind, batch.addFiles)}
        />
        <ControlColumn
          source={selected}
          result={selectedResult}
          sources={batch.sources}
          results={batch.results}
          settings={batch.settings}
          webpSupported={batch.webpSupported}
          faviconEntry={cachedFavicon(favicons.entries, selected)}
          panel={panel}
          panelHref={panelHref}
          onPanelChange={onPanelChange}
          onSettings={batch.patchSettings}
          onFavicon={favicons.save}
          onClear={batch.clear}
        />
      </div>
      <ErrorDialog errors={batch.errors} onClose={batch.dismissErrors} />
    </div>
  );
}

function PreviewStage({
  source,
  result,
  dragging,
  onFiles,
  onSample,
}: {
  source: SourceImage | null;
  result: EncodeResult | undefined;
  dragging: boolean;
  onFiles: (files: readonly File[]) => void;
  onSample: (kind: SampleKind) => void;
}) {
  if (!source) {
    return (
      <DropZone dragging={dragging} onFiles={onFiles} onSample={onSample} />
    );
  }
  if (result?.status === 'error') {
    return (
      <SourceFrame source={source}>
        <p className="text-destructive text-sm">
          {imageText.errors[result.errorCode ?? 'encode']}
        </p>
      </SourceFrame>
    );
  }
  if (result?.url) {
    return <CompareView beforeUrl={source.url} afterUrl={result.url} />;
  }
  return (
    <SourceFrame source={source}>
      <p className="text-muted-foreground text-sm">{imageText.processing}</p>
    </SourceFrame>
  );
}

function SourceFrame({
  source,
  children,
}: {
  source: SourceImage;
  children: ReactNode;
}) {
  return (
    <div className="border-border flex h-full min-h-80 flex-col gap-3 rounded-[min(var(--radius-4xl),24px)] border p-4">
      <img
        src={source.url}
        alt=""
        className="max-h-[32rem] w-full rounded-2xl object-contain"
      />
      {children}
    </div>
  );
}

function ControlColumn({
  source,
  result,
  sources,
  results,
  settings,
  webpSupported,
  faviconEntry,
  panel,
  panelHref,
  onPanelChange,
  onSettings,
  onFavicon,
  onClear,
}: {
  source: SourceImage | null;
  result: EncodeResult | undefined;
  sources: readonly SourceImage[];
  results: Record<string, EncodeResult>;
  settings: EncodeSettings;
  webpSupported: boolean;
  faviconEntry: FaviconEntry | undefined;
  panel: ImagePanel;
  panelHref?: (panel: ImagePanel) => string;
  onPanelChange: (panel: ImagePanel) => void;
  onSettings: (partial: Partial<EncodeSettings>) => void;
  onFavicon: (id: string, entry: FaviconEntry) => void;
  onClear: () => void;
}) {
  const idle = sources.length === 0;
  const packKey = sources
    .map((item) => `${item.id}:${results[item.id]?.status ?? ''}`)
    .join('|');
  const { packing, packError, pack } = usePackDownload(packKey);
  const tabs = [
    ['compress', imageText.tabCompress],
    ['convert', imageText.tabConvert],
    ['favicon', imageText.tabFavicon],
  ] as const;
  const encodePane = (
    <EncodePane
      idle={idle}
      source={source}
      result={result}
      sources={sources}
      results={results}
      settings={settings}
      webpSupported={webpSupported}
      packing={packing}
      packError={packError}
      onSettings={onSettings}
      onPack={() =>
        void pack(() => downloadArchive(sources, results), imageText.packFailed)
      }
      onClear={onClear}
    />
  );
  return (
    <Tabs
      value={panel}
      onValueChange={
        panelHref
          ? undefined
          : (value) => {
              if (
                value === 'compress' ||
                value === 'convert' ||
                value === 'favicon'
              ) {
                onPanelChange(value);
              }
            }
      }
      className="gap-5"
    >
      <TabsList className="h-auto max-w-full flex-wrap">
        {tabs.map(([value, label]) => (
          <TabsTrigger
            key={value}
            value={value}
            nativeButton={panelHref ? false : undefined}
            className="px-3"
            render={
              panelHref ? (
                <Link to={panelHref(value)} preventScrollReset />
              ) : undefined
            }
          >
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="compress" className="flex flex-col gap-6">
        {encodePane}
      </TabsContent>
      <TabsContent value="convert" className="flex flex-col gap-6">
        {encodePane}
      </TabsContent>
      <TabsContent value="favicon">
        <FaviconPanel
          source={source}
          entry={faviconEntry}
          onEntry={onFavicon}
        />
      </TabsContent>
    </Tabs>
  );
}

function EncodePane({
  idle,
  source,
  result,
  sources,
  results,
  settings,
  webpSupported,
  packing,
  packError,
  onSettings,
  onPack,
  onClear,
}: {
  idle: boolean;
  source: SourceImage | null;
  result: EncodeResult | undefined;
  sources: readonly SourceImage[];
  results: Record<string, EncodeResult>;
  settings: EncodeSettings;
  webpSupported: boolean;
  packing: boolean;
  packError: string | null;
  onSettings: (partial: Partial<EncodeSettings>) => void;
  onPack: () => void;
  onClear: () => void;
}) {
  return (
    <>
      {idle ? (
        <p className="text-muted-foreground text-sm">{imageText.needsImage}</p>
      ) : null}
      <EncodeControls
        settings={settings}
        webpSupported={webpSupported}
        disabled={idle}
        onChange={onSettings}
      />
      {source ? <ResultStats source={source} result={result} /> : null}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={!canDownload(result)}
          onClick={() => {
            if (!source) return;
            downloadOne(sources, results, source.id);
          }}
        >
          {imageText.downloadCurrent}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!readyToPack(sources, results) || packing}
          onClick={onPack}
        >
          {packing ? imageText.packing : imageText.downloadAll}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={idle}
          onClick={onClear}
        >
          {imageText.clear}
        </Button>
      </div>
      {packError ? (
        <p role="alert" className="text-destructive text-sm">
          {packError}
        </p>
      ) : null}
    </>
  );
}

function cachedFavicon(
  entries: Record<string, FaviconEntry>,
  source: SourceImage | null,
): FaviconEntry | undefined {
  if (!source) return undefined;
  return entries[source.id];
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
): void {
  const source = sources.find((item) => item.id === id);
  const result = source ? results[source.id] : undefined;
  if (!source || !result?.blob || result.status !== 'ready' || !result.format) {
    return;
  }
  downloadBlob(result.blob, outputFileName(source.fileName, result.format));
  track('tool_downloaded', { tool: 'image', kind: 'single' });
}

async function downloadArchive(
  sources: readonly SourceImage[],
  results: Record<string, EncodeResult>,
): Promise<void> {
  const entries: { name: string; data: Uint8Array }[] = [];
  for (const source of sources) {
    const result = results[source.id];
    if (result?.status !== 'ready' || !result.blob || !result.format) continue;
    entries.push({
      name: outputFileName(source.fileName, result.format),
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
  track('tool_downloaded', { tool: 'image', kind: 'zip' });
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
