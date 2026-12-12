import { Button } from '#/components/ui/button.tsx';
import { cn } from '#/lib/utils.ts';
import { formatBytes, savingsOf } from './core/bytes.ts';
import { imageText } from './text.ts';
import type { EncodeResult, SourceImage } from './use-images.ts';

export function BatchList({
  sources,
  results,
  selectedId,
  onSelect,
  onDownload,
}: {
  sources: readonly SourceImage[];
  results: Record<string, EncodeResult>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDownload: (id: string) => void;
}) {
  if (sources.length === 0) return null;
  return (
    <ul className="border-border divide-border divide-y rounded-2xl border">
      {sources.map((source) => (
        <BatchRow
          key={source.id}
          source={source}
          result={results[source.id]}
          selected={source.id === selectedId}
          onSelect={onSelect}
          onDownload={onDownload}
        />
      ))}
    </ul>
  );
}

function BatchRow({
  source,
  result,
  selected,
  onSelect,
  onDownload,
}: {
  source: SourceImage;
  result: EncodeResult | undefined;
  selected: boolean;
  onSelect: (id: string) => void;
  onDownload: (id: string) => void;
}) {
  const ready = result?.status === 'ready' && result.blob != null;
  return (
    <li
      className={cn(
        'flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center',
        selected && 'bg-muted',
      )}
    >
      <button
        type="button"
        className="min-w-0 flex-1 text-left"
        aria-current={selected ? 'true' : undefined}
        onClick={() => onSelect(source.id)}
      >
        <span className="block truncate text-base">{source.fileName}</span>
        <span className="text-muted-foreground text-sm">
          {itemSummary(source, result)}
        </span>
      </button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={!ready}
        onClick={() => onDownload(source.id)}
      >
        {imageText.download}
      </Button>
    </li>
  );
}

function itemSummary(
  source: SourceImage,
  result: EncodeResult | undefined,
): string {
  const before = formatBytes(source.bytes);
  if (!result || result.status === 'processing' || result.bytes == null) {
    if (result?.status === 'error') return `${before} ${imageText.failed}`;
    return `${before} ${imageText.processing}`;
  }
  const after = formatBytes(result.bytes);
  const savings = savingsOf(source.bytes, result.bytes);
  const change = savings.larger
    ? imageText.larger
    : `${imageText.saved} ${savings.percent}%`;
  return `${before} → ${after} ${change}`;
}
