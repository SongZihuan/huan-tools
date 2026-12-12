import type { ReactNode } from 'react';
import { Button } from '#/components/ui/button.tsx';
import { Field, FieldLabel } from '#/components/ui/field.tsx';
import { ToggleGroup, ToggleGroupItem } from '#/components/ui/toggle-group.tsx';
import { cn } from '#/lib/utils.ts';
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

export function ControlSlot({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('inline-flex h-9 items-center', className)}>
      {children}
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
    <ControlSlot>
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
    </ControlSlot>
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
      <div className="flex h-7 items-center justify-between gap-3">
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
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-b border-border py-2 sm:grid-cols-[6rem_minmax(0,1fr)_auto]">
      <span className="text-muted-foreground text-sm sm:col-start-1 sm:row-start-1">
        {label}
      </span>
      <span className="col-start-2 row-start-1 sm:col-start-3">
        <CopyButton
          text={value}
          idle={devformatText.copy}
          name={copyName ?? label}
          size="sm"
        />
      </span>
      <span className="col-span-2 font-mono text-xs whitespace-nowrap tabular-nums sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:text-sm">
        {value.length > 0 ? value : devformatText.emptyMark}
      </span>
    </div>
  );
}
