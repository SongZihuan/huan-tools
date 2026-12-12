import { useState } from 'react';
import { Field, FieldLabel } from '#/components/ui/field.tsx';
import { Switch } from '#/components/ui/switch.tsx';
import { decodeBase64, encodeBase64 } from './core/base64.ts';
import { base64Sample } from './samples.ts';
import { devformatText } from './text.ts';
import { useProcessedAction } from './use-processed.ts';
import { ActionBar, ChoiceGroup, ControlSlot, Editor } from './workbench.tsx';

type Direction = 'encode' | 'decode';

const directionOptions: readonly { value: Direction; label: string }[] = [
  { value: 'encode', label: devformatText.base64.encode },
  { value: 'decode', label: devformatText.base64.decode },
];

export function Base64Panel() {
  const [input, setInput] = useState('');
  const [direction, setDirection] = useState<Direction>('encode');
  const [urlSafe, setUrlSafe] = useState(false);
  const outcome =
    direction === 'encode'
      ? { ok: true as const, text: encodeBase64(input, urlSafe) }
      : decodeBase64(input, urlSafe);
  const output = outcome.ok ? outcome.text : '';
  const error = outcome.ok ? null : devformatText.base64.errors[outcome.code];
  useProcessedAction(
    'base64',
    input.trim().length > 0 && outcome.ok && output.length > 0,
    `${direction}:${String(urlSafe)}:${input.length}`,
  );
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <Field className="w-auto">
          <FieldLabel>{devformatText.base64.directionLabel}</FieldLabel>
          <ChoiceGroup
            label={devformatText.base64.directionLabel}
            value={direction}
            options={directionOptions}
            onChange={setDirection}
          />
        </Field>
        <ControlSlot className="gap-3">
          <Switch
            id="base64-url-safe"
            checked={urlSafe}
            onCheckedChange={setUrlSafe}
          />
          <FieldLabel htmlFor="base64-url-safe">
            {devformatText.base64.urlSafe}
          </FieldLabel>
        </ControlSlot>
      </div>
      <ActionBar
        actions={[
          {
            label: devformatText.sample,
            onClick: () => setInput(sampleFor(direction, urlSafe)),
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
          id="base64-input"
          label={devformatText.input}
          value={input}
          invalid={error != null}
          error={error}
          onChange={setInput}
        />
        <Editor
          id="base64-output"
          label={devformatText.output}
          value={output}
          readOnly
          copyable
        />
      </div>
    </div>
  );
}

function sampleFor(direction: Direction, urlSafe: boolean): string {
  if (direction === 'encode') return base64Sample;
  return encodeBase64(base64Sample, urlSafe);
}

function swap(
  output: string,
  setInput: (value: string) => void,
  setDirection: (update: (current: Direction) => Direction) => void,
): void {
  setInput(output);
  setDirection((current) => (current === 'encode' ? 'decode' : 'encode'));
}
