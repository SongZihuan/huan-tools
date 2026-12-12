import { useState } from 'react';
import { ToggleGroup, ToggleGroupItem } from '#/components/ui/toggle-group.tsx';
import { cn } from '#/lib/utils.ts';
import { imageText } from './text.ts';

type CompareMode = 'split' | 'side';

export function CompareView({
  beforeUrl,
  afterUrl,
}: {
  beforeUrl: string;
  afterUrl: string;
}) {
  const [mode, setMode] = useState<CompareMode>('split');
  const [position, setPosition] = useState(50);
  return (
    <div className="flex flex-col gap-3">
      <ToggleGroup
        value={[mode]}
        onValueChange={(groupValue) => {
          const next = groupValue[0];
          if (next === 'split' || next === 'side') setMode(next);
        }}
        aria-label={imageText.compareLabel}
      >
        <ToggleGroupItem value="split">
          {imageText.compareSplit}
        </ToggleGroupItem>
        <ToggleGroupItem value="side">{imageText.compareSide}</ToggleGroupItem>
      </ToggleGroup>
      {mode === 'split' ? (
        <SplitCompare
          beforeUrl={beforeUrl}
          afterUrl={afterUrl}
          position={position}
          onPosition={setPosition}
        />
      ) : (
        <SideCompare beforeUrl={beforeUrl} afterUrl={afterUrl} />
      )}
    </div>
  );
}

function SplitCompare({
  beforeUrl,
  afterUrl,
  position,
  onPosition,
}: {
  beforeUrl: string;
  afterUrl: string;
  position: number;
  onPosition: (position: number) => void;
}) {
  const clamped = clampPosition(position);
  return (
    <div
      className="checkerboard relative cursor-col-resize touch-none overflow-hidden rounded-2xl select-none"
      role="slider"
      tabIndex={0}
      aria-label={imageText.compareLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      aria-valuetext={`${clamped}%`}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        onPosition(positionFromPointer(event));
      }}
      onPointerMove={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        onPosition(positionFromPointer(event));
      }}
      onKeyDown={(event) => onPosition(positionFromKey(event, clamped))}
    >
      <img
        src={afterUrl}
        alt={imageText.processed}
        className="block h-auto w-full"
      />
      <div className={cn('absolute inset-0', `compare-clip-${clamped}`)}>
        <img
          src={beforeUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-fill"
        />
      </div>
      <div
        className={cn(
          'bg-background pointer-events-none absolute inset-y-0 w-px -translate-x-1/2',
          `compare-at-${clamped}`,
        )}
      />
      <div
        className={cn(
          'bg-background pointer-events-none absolute top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-md ring-1 ring-foreground/10',
          `compare-at-${clamped}`,
        )}
      />
    </div>
  );
}

function SideCompare({
  beforeUrl,
  afterUrl,
}: {
  beforeUrl: string;
  afterUrl: string;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <CompareFigure url={beforeUrl} label={imageText.original} />
      <CompareFigure url={afterUrl} label={imageText.processed} />
    </div>
  );
}

function CompareFigure({ url, label }: { url: string; label: string }) {
  return (
    <figure className="flex flex-col gap-2">
      <div className="checkerboard overflow-hidden rounded-2xl">
        <img src={url} alt={label} className="block h-auto w-full" />
      </div>
      <figcaption className="text-muted-foreground text-sm">{label}</figcaption>
    </figure>
  );
}

function positionFromPointer(
  event: React.PointerEvent<HTMLDivElement>,
): number {
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.width <= 0) return 50;
  return clampPosition(((event.clientX - rect.left) / rect.width) * 100);
}

function positionFromKey(event: React.KeyboardEvent, position: number): number {
  const step = event.shiftKey ? 10 : 2;
  if (event.key === 'ArrowLeft') return stepPosition(event, position - step);
  if (event.key === 'ArrowRight') return stepPosition(event, position + step);
  if (event.key === 'Home') return stepPosition(event, 0);
  if (event.key === 'End') return stepPosition(event, 100);
  return position;
}

function stepPosition(event: React.KeyboardEvent, position: number): number {
  event.preventDefault();
  return clampPosition(position);
}

function clampPosition(position: number): number {
  return Math.min(100, Math.max(0, Math.round(position)));
}
