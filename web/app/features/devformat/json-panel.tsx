import { useState } from 'react';
import { Field, FieldLabel } from '#/components/ui/field.tsx';
import { Switch } from '#/components/ui/switch.tsx';
import { formatJson, type JsonIndent, type JsonOutcome } from './core/json.ts';
import { jsonSample } from './samples.ts';
import { devformatText } from './text.ts';
import { useProcessedAction } from './use-processed.ts';
import { ActionBar, ChoiceGroup, ControlSlot, Editor } from './workbench.tsx';

const indentOptions: readonly { value: JsonIndent; label: string }[] = [
  { value: 'space2', label: devformatText.json.indent2 },
  { value: 'space4', label: devformatText.json.indent4 },
  { value: 'tab', label: devformatText.json.indentTab },
  { value: 'minify', label: devformatText.json.minify },
];

export function JsonPanel() {
  const [input, setInput] = useState('');
  const [indent, setIndent] = useState<JsonIndent>('space2');
  const [sortKeys, setSortKeys] = useState(false);
  const outcome = formatJson(input, { indent, sortKeys });
  const output = outcome.ok ? outcome.text : '';
  const error = jsonError(outcome);
  useProcessedAction(
    'json',
    input.trim().length > 0 && outcome.ok && output.length > 0,
    `${indent}:${String(sortKeys)}:${input.length}`,
  );
  return (
    <div className="flex flex-col gap-6">
      <JsonOptions
        indent={indent}
        sortKeys={sortKeys}
        onIndent={setIndent}
        onSortKeys={setSortKeys}
      />
      <ActionBar
        actions={[
          {
            label: devformatText.sample,
            onClick: () => setInput(jsonSample),
          },
          {
            label: devformatText.copyResult,
            copyText: output,
            disabled: output.length === 0,
            primary: true,
          },
          {
            label: devformatText.fillInput,
            onClick: () => setInput(output),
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
          id="json-input"
          label={devformatText.input}
          value={input}
          invalid={error != null}
          error={error}
          onChange={setInput}
        />
        <Editor
          id="json-output"
          label={devformatText.output}
          value={output}
          readOnly
          copyable
        />
      </div>
    </div>
  );
}

function JsonOptions({
  indent,
  sortKeys,
  onIndent,
  onSortKeys,
}: {
  indent: JsonIndent;
  sortKeys: boolean;
  onIndent: (indent: JsonIndent) => void;
  onSortKeys: (sortKeys: boolean) => void;
}) {
  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
      <Field className="w-auto">
        <FieldLabel>{devformatText.json.indentLabel}</FieldLabel>
        <ChoiceGroup
          label={devformatText.json.indentLabel}
          value={indent}
          options={indentOptions}
          onChange={onIndent}
        />
      </Field>
      <ControlSlot className="gap-3">
        <Switch
          id="json-sort-keys"
          checked={sortKeys}
          onCheckedChange={onSortKeys}
        />
        <FieldLabel htmlFor="json-sort-keys">
          {devformatText.json.sortKeys}
        </FieldLabel>
      </ControlSlot>
    </div>
  );
}

function jsonError(outcome: JsonOutcome): string | null {
  if (outcome.ok) return null;
  return devformatText.json.errorAt(
    outcome.line,
    outcome.column,
    devformatText.json.errors[outcome.code],
  );
}
