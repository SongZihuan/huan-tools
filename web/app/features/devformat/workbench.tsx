import { Button } from '#/components/ui/button.tsx';
import { Field, FieldLabel } from '#/components/ui/field.tsx';
import { ToggleGroup, ToggleGroupItem } from '#/components/ui/toggle-group.tsx';
import { CopyButton } from './copy-notice.tsx';
import { devformatText } from './text.ts';

const editorClass =
  'border-border bg-input/50 w-full min-h-64 flex-1 resize-y rounded-[min(var(--radius-4xl),24px)] border px-4 py-3 font-mono text-base leading-relaxed outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 read-only:resize-none lg:min-h-80';

export type WorkbenchAction = {
  label: string;
  onClick?: () => void;
  copyText?: string;
  disabled?: boolean;
  primary?: boolean;
};

export function ActionBar({
  actions,
}: {
  actions: readonly WorkbenchAction[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) =>
        action.copyText == null ? (
          <Button
            key={action.label}
            type="button"
            variant={action.primary ? 'default' : 'outline'}
            disabled={action.disabled}
            onClick={action.onClick}
          >
            {action.label}
          </Button>
        ) : (
          <CopyButton
            key={action.label}
            text={action.copyText}
            idle={action.label}
            variant={action.primary ? 'default' : 'outline'}
            disabled={action.disabled}
          />
        ),
      )}
    </div>
  );
}

export function ChoiceGroup<Value extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: Value;
  options: readonly { value: Value; label: string }[];
  onChange: (value: Value) => void;
}) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={(group) => {
        const next = group[0];
        const match = options.find((item) => item.value === next);
        if (match) onChange(match.value);
      }}
    >
      {options.map((item) => (
        <ToggleGroupItem key={item.value} value={item.value}>
          {item.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function Editor({
  id,
  label,
  value,
  onChange,
  readOnly = false,
  invalid = false,
  error,
  copyable = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  invalid?: boolean;
  error?: string | null;
  copyable?: boolean;
}) {
  const errorId = `${id}-error`;
  return (
    <Field className="h-full">
      <div className="flex items-center justify-between gap-3">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {copyable ? (
          <CopyButton
            text={value}
            idle={devformatText.copy}
            name={label}
            size="sm"
          />
        ) : null}
      </div>
      {error ? (
        <p id={errorId} className="text-destructive text-sm">
          {error}
        </p>
      ) : null}
      <textarea
        id={id}
        className={editorClass}
        value={value}
        readOnly={readOnly}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-invalid={invalid ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange?.(event.currentTarget.value)}
      />
    </Field>
  );
}

export function ResultLine({
  label,
  value,
  copyName,
}: {
  label: string;
  value: string;
  copyName?: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 border-b border-border py-2">
      <span className="text-muted-foreground w-24 shrink-0 text-sm">
        {label}
      </span>
      <span className="min-w-0 flex-1 overflow-x-auto font-mono text-base whitespace-nowrap tabular-nums">
        {value.length > 0 ? value : devformatText.emptyMark}
      </span>
      <CopyButton
        text={value}
        idle={devformatText.copy}
        name={copyName ?? label}
        size="sm"
      />
    </div>
  );
}
