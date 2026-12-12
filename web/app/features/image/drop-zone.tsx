import { ImagePlus } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { cn } from '#/lib/utils.ts';
import { drawSample, type SampleKind } from './samples.ts';
import { imageText } from './text.ts';

export function DropZone({
  compact,
  dragging,
  onFiles,
  onSample,
}: {
  compact: boolean;
  dragging: boolean;
  onFiles: (files: FileList) => void;
  onSample: (kind: SampleKind) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <label
        className={cn(
          'border-border flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[min(var(--radius-4xl),24px)] border border-dashed px-6 py-10 text-center',
          compact ? 'min-h-24 py-6' : 'min-h-64',
          dragging && 'border-primary bg-primary/5',
        )}
      >
        <input
          className="sr-only"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          aria-label={imageText.chooseFiles}
          onChange={(event) => {
            const files = event.currentTarget.files;
            if (files && files.length > 0) onFiles(files);
            event.currentTarget.value = '';
          }}
        />
        <ImagePlus className="text-muted-foreground size-8" />
        <span className="text-base font-medium">{imageText.dropTitle}</span>
        <span className="text-muted-foreground text-sm">
          {imageText.dropHint}
        </span>
      </label>
      {compact ? null : (
        <div className="flex flex-col gap-3">
          <h2 className="font-heading text-base font-semibold">
            {imageText.samplesHeading}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <SampleButton
              kind="geometry"
              label={imageText.sampleGeometry}
              onSample={onSample}
            />
            <SampleButton
              kind="card"
              label={imageText.sampleCard}
              onSample={onSample}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function SampleButton({
  kind,
  label,
  onSample,
}: {
  kind: SampleKind;
  label: string;
  onSample: (kind: SampleKind) => void;
}) {
  return (
    <button
      type="button"
      className="border-border hover:bg-muted overflow-hidden rounded-2xl border text-left"
      onClick={() => onSample(kind)}
    >
      <SampleCanvas kind={kind} />
      <span className="block px-3 py-2 text-sm">{label}</span>
    </button>
  );
}

function SampleCanvas({ kind }: { kind: SampleKind }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    drawSample(context, kind, canvas.width, canvas.height);
  }, [kind]);
  return (
    <canvas
      ref={ref}
      width={480}
      height={320}
      className="block h-auto w-full"
    />
  );
}
