import { ImagePlus } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '#/components/ui/button.tsx';
import { cn } from '#/lib/utils.ts';
import type { SampleKind } from './samples.ts';
import { imageText } from './text.ts';

export function DropZone({
  dragging,
  onFiles,
  onSample,
}: {
  dragging: boolean;
  onFiles: (files: readonly File[]) => void;
  onSample: (kind: SampleKind) => void;
}) {
  return (
    <div
      className={cn(
        'border-border flex h-full min-h-80 flex-col rounded-[min(var(--radius-4xl),24px)] border border-dashed',
        dragging && 'border-primary bg-primary/5',
      )}
    >
      <label className="flex flex-1 cursor-pointer flex-col items-center justify-center gap-3 px-6 py-10 text-center">
        <input
          className="sr-only"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          aria-label={imageText.chooseFiles}
          onChange={(event) => takeFiles(event, onFiles)}
        />
        <ImagePlus className="text-muted-foreground size-8" />
        <span className="text-base font-medium">{imageText.dropTitle}</span>
        <span className="text-muted-foreground text-sm">
          {imageText.dropHint}
        </span>
      </label>
      <div className="flex flex-wrap items-center justify-center gap-2 px-4 pb-4">
        <span className="text-muted-foreground text-sm">
          {imageText.samplePrompt}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onSample('geometry')}
        >
          {imageText.sampleGeometry}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onSample('card')}
        >
          {imageText.sampleCard}
        </Button>
      </div>
    </div>
  );
}

export function AddImageButton({
  onFiles,
}: {
  onFiles: (files: readonly File[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        className="sr-only"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        aria-hidden="true"
        tabIndex={-1}
        onChange={(event) => takeFiles(event, onFiles)}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => input.current?.click()}
      >
        {imageText.addFiles}
      </Button>
    </>
  );
}

export function takeFiles(
  event: { currentTarget: HTMLInputElement },
  onFiles: (files: readonly File[]) => void,
): void {
  const files = event.currentTarget.files;
  if (!files || files.length === 0) return;
  const list = Array.from(files);
  event.currentTarget.value = '';
  onFiles(list);
}
