import { useState } from 'react';
import { Field, FieldLabel } from '#/components/ui/field.tsx';
import {
  type QueryPair,
  queryPairs,
  transformUrl,
  type UrlDirection,
  type UrlMode,
} from './core/url.ts';
import { urlSample } from './samples.ts';
import { devformatText } from './text.ts';
import { useProcessedAction } from './use-processed.ts';
import { ActionBar, ChoiceGroup, Editor } from './workbench.tsx';

const directionOptions: readonly { value: UrlDirection; label: string }[] = [
  { value: 'encode', label: devformatText.url.encode },
  { value: 'decode', label: devformatText.url.decode },
];

const modeOptions: readonly { value: UrlMode; label: string }[] = [
  { value: 'component', label: devformatText.url.component },
  { value: 'uri', label: devformatText.url.uri },
];

export function UrlPanel() {
  const [input, setInput] = useState('');
  const [direction, setDirection] = useState<UrlDirection>('encode');
  const [mode, setMode] = useState<UrlMode>('component');
  const outcome = transformUrl(input, mode, direction);
  const output = outcome.ok ? outcome.text : '';
  const error = outcome.ok ? null : devformatText.url.errors[outcome.code];
  const plain = direction === 'decode' && outcome.ok ? outcome.text : input;
  useProcessedAction(
    'url',
    input.trim().length > 0 && outcome.ok && output.length > 0,
    `${direction}:${mode}:${input.length}`,
  );
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <Field className="w-auto">
          <FieldLabel>{devformatText.url.directionLabel}</FieldLabel>
          <ChoiceGroup
            label={devformatText.url.directionLabel}
            value={direction}
            options={directionOptions}
            onChange={setDirection}
          />
        </Field>
        <Field className="w-auto">
          <FieldLabel>{devformatText.url.modeLabel}</FieldLabel>
          <ChoiceGroup
            label={devformatText.url.modeLabel}
            value={mode}
            options={modeOptions}
            onChange={setMode}
          />
        </Field>
      </div>
      <ActionBar
        actions={[
          {
            label: devformatText.sample,
            onClick: () => setInput(sampleFor(direction, mode)),
          },
          {
            label: devformatText.copyResult,
            copyText: output,
            disabled: output.length === 0,
            primary: true,
          },
          {
            label: devformatText.swap,
            onClick: () => swap(output, setInput, setDirection),
            disabled: output.length === 0,
          },
          {
            label: devformatText.clear,
            onClick: () => setInput(''),
            disabled: input.length === 0,
          },
        ]}
      />
      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
        <Editor
          id="url-input"
          label={devformatText.input}
          value={input}
          invalid={error != null}
          error={error}
          onChange={setInput}
        />
        <Editor
          id="url-output"
          label={devformatText.output}
          value={output}
          readOnly
          copyable
        />
      </div>
      <QueryList pairs={queryPairs(plain)} />
    </div>
  );
}

function QueryList({ pairs }: { pairs: readonly QueryPair[] }) {
  if (pairs.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-sm font-medium">{devformatText.url.query}</h2>
      <div className="flex flex-col">
        {pairs.map((pair, index) => (
          <div
            key={`${pair.key}\0${String(index)}`}
            className="grid grid-cols-1 gap-1 border-b border-border py-2 sm:grid-cols-[minmax(8rem,max-content)_minmax(0,1fr)] sm:gap-x-6"
          >
            <span className="text-muted-foreground font-mono text-base break-all">
              {pair.key}
            </span>
            <span className="font-mono text-base break-all">{pair.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function sampleFor(direction: UrlDirection, mode: UrlMode): string {
  if (direction === 'encode') return urlSample;
  const encoded = transformUrl(urlSample, mode, 'encode');
  return encoded.ok ? encoded.text : urlSample;
}

function swap(
  output: string,
  setInput: (value: string) => void,
  setDirection: (update: (current: UrlDirection) => UrlDirection) => void,
): void {
  setInput(output);
  setDirection((current) => (current === 'encode' ? 'decode' : 'encode'));
}
