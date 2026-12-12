import { useState } from 'react';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field.tsx';
import { Input } from '#/components/ui/input.tsx';
import { Slider } from '#/components/ui/slider.tsx';
import { Switch } from '#/components/ui/switch.tsx';
import { ToggleGroup, ToggleGroupItem } from '#/components/ui/toggle-group.tsx';
import type { EncodeSettings } from './canvas.ts';
import { MAX_QUALITY, MIN_QUALITY } from './core/constants.ts';
import {
  formatDisplayName,
  type OutputFormat,
  outputFormats,
} from './core/filename.ts';
import { parsePixelLimit } from './core/fit-size.ts';
import { imageText } from './text.ts';

export function EncodeControls({
  settings,
  webpSupported,
  disabled = false,
  onChange,
}: {
  settings: EncodeSettings;
  webpSupported: boolean;
  disabled?: boolean;
  onChange: (partial: Partial<EncodeSettings>) => void;
}) {
  const png = settings.format === 'png';
  return (
    <FieldGroup className="gap-8">
      <Field>
        <FieldLabel>{imageText.formatLabel}</FieldLabel>
        <FormatToggle
          format={settings.format}
          webpSupported={webpSupported}
          disabled={disabled}
          onChange={onChange}
        />
        {webpSupported ? null : (
          <FieldDescription>{imageText.webpUnsupported}</FieldDescription>
        )}
      </Field>
      <Field data-disabled={png ? true : undefined}>
        <FieldLabel>
          {imageText.qualityLabel} {settings.quality}
        </FieldLabel>
        <Slider
          min={MIN_QUALITY}
          max={MAX_QUALITY}
          step={1}
          value={settings.quality}
          disabled={disabled || png}
          aria-label={imageText.qualityLabel}
          onValueChange={(value) => {
            const next = typeof value === 'number' ? value : value[0];
            if (typeof next === 'number') onChange({ quality: next });
          }}
        />
        {png ? (
          <FieldDescription>{imageText.pngQualityHint}</FieldDescription>
        ) : null}
      </Field>
      <LimitField
        id="max-width"
        label={imageText.maxWidth}
        limit={settings.maxWidth}
        disabled={disabled}
        onLimit={(maxWidth) => onChange({ maxWidth })}
      />
      <LimitField
        id="max-height"
        label={imageText.maxHeight}
        limit={settings.maxHeight}
        disabled={disabled}
        onLimit={(maxHeight) => onChange({ maxHeight })}
      />
      <Field orientation="horizontal">
        <Switch
          id="keep-aspect"
          checked={settings.keepAspect}
          disabled={disabled}
          onCheckedChange={(checked) => onChange({ keepAspect: checked })}
        />
        <FieldLabel htmlFor="keep-aspect">{imageText.keepAspect}</FieldLabel>
      </Field>
    </FieldGroup>
  );
}

function FormatToggle({
  format,
  webpSupported,
  disabled,
  onChange,
}: {
  format: OutputFormat;
  webpSupported: boolean;
  disabled: boolean;
  onChange: (partial: Partial<EncodeSettings>) => void;
}) {
  return (
    <ToggleGroup
      value={[format]}
      disabled={disabled}
      onValueChange={(groupValue) => {
        if (disabled) return;
        const next = groupValue[0];
        if (!isFormat(next) || (next === 'webp' && !webpSupported)) return;
        onChange({ format: next });
      }}
      aria-label={imageText.formatLabel}
    >
      {outputFormats.map((item) => (
        <ToggleGroupItem
          key={item}
          value={item}
          disabled={disabled || (item === 'webp' && !webpSupported)}
        >
          {formatDisplayName(item)}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function LimitField({
  id,
  label,
  limit,
  disabled,
  onLimit,
}: {
  id: string;
  label: string;
  limit: number | null;
  disabled: boolean;
  onLimit: (limit: number | null) => void;
}) {
  const [text, setText] = useState(limitText(limit));
  const [seen, setSeen] = useState(limit);
  if (limit !== seen) {
    setSeen(limit);
    setText(limitText(limit));
  }
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        inputMode="numeric"
        placeholder={imageText.unlimited}
        disabled={disabled}
        value={text}
        onChange={(event) => {
          const next = event.currentTarget.value;
          if (next !== '' && !/^\d+$/.test(next)) return;
          setText(next);
          onLimit(parsePixelLimit(next));
        }}
        onBlur={() => {
          const parsed = parsePixelLimit(text);
          setText(parsed == null ? '' : String(parsed));
        }}
      />
    </Field>
  );
}

function limitText(limit: number | null): string {
  return limit == null ? '' : String(limit);
}

function isFormat(value: string | undefined): value is OutputFormat {
  return value === 'webp' || value === 'jpeg' || value === 'png';
}
