import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert.tsx';
import { Badge } from '#/components/ui/badge.tsx';
import { formatBytes, savingsOf } from './core/bytes.ts';
import {
  displayNameFromMime,
  formatDisplayName,
  type OutputFormat,
} from './core/filename.ts';
import { imageText } from './text.ts';
import type { EncodeResult, SourceImage } from './use-images.ts';

export function ResultStats({
  source,
  result,
}: {
  source: SourceImage;
  result: EncodeResult | undefined;
}) {
  if (result?.status === 'error') {
    return (
      <Alert variant="destructive">
        <AlertTitle>{imageText.failed}</AlertTitle>
        <AlertDescription>
          {imageText.errors[result.errorCode ?? 'encode']}
        </AlertDescription>
      </Alert>
    );
  }
  if (!hasMeasuredResult(result)) {
    return (
      <p className="text-muted-foreground text-sm">{imageText.processing}</p>
    );
  }
  return (
    <ReadyStats
      source={source}
      bytes={result.bytes}
      width={result.width}
      height={result.height}
      format={result.format}
      processing={result.status === 'processing'}
    />
  );
}

function hasMeasuredResult(
  result: EncodeResult | undefined,
): result is EncodeResult & {
  format: OutputFormat;
  bytes: number;
  width: number;
  height: number;
} {
  return (
    result?.format != null &&
    result.bytes != null &&
    result.width != null &&
    result.height != null
  );
}

function ReadyStats({
  source,
  bytes,
  width,
  height,
  format,
  processing,
}: {
  source: SourceImage;
  bytes: number;
  width: number;
  height: number;
  format: OutputFormat;
  processing: boolean;
}) {
  const savings = savingsOf(source.bytes, bytes);
  const sourceFormat = displayNameFromMime(source.blob.type);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span>
          {imageText.original}
          {sourceFormat ? ` ${sourceFormat}` : ''} {formatBytes(source.bytes)}
        </span>
        <span aria-hidden="true">→</span>
        <span>
          {imageText.processed} {formatDisplayName(format)} {formatBytes(bytes)}
        </span>
        <SavingsBadge larger={savings.larger} percent={savings.percent} />
        <span>
          {source.width}×{source.height} → {width}×{height}
        </span>
        {processing ? (
          <span className="text-muted-foreground">{imageText.processing}</span>
        ) : null}
      </div>
      {savings.larger ? <LargerAlert /> : null}
    </div>
  );
}

function SavingsBadge({
  larger,
  percent,
}: {
  larger: boolean;
  percent: number;
}) {
  if (larger) return <Badge variant="outline">{imageText.larger}</Badge>;
  return (
    <Badge>
      {imageText.saved} {percent}%
    </Badge>
  );
}

function LargerAlert() {
  return (
    <Alert>
      <AlertTitle>{imageText.larger}</AlertTitle>
      <AlertDescription>{imageText.largerDetail}</AlertDescription>
    </Alert>
  );
}
