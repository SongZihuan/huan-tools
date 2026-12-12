import { useEffect, useState } from 'react';
import { Button } from '#/components/ui/button.tsx';
import { Field, FieldLabel } from '#/components/ui/field.tsx';
import { Input } from '#/components/ui/input.tsx';
import { cn } from '#/lib/utils.ts';
import { CopyButton } from './copy-notice.tsx';
import {
  type DateToTimestamp,
  namedTimeZones,
  partsFromLocalValue,
  type TimestampToDate,
  type TimestampUnit,
  timestampToZoned,
  unixParts,
  type ZoneChoice,
  zonedToTimestamp,
} from './core/timestamp.ts';
import { timestampSample } from './samples.ts';
import { devformatText } from './text.ts';
import { useProcessedAction } from './use-processed.ts';
import {
  ActionBar,
  ChoiceGroup,
  ControlSlot,
  ResultLine,
} from './workbench.tsx';

const unitOptions: readonly { value: TimestampUnit; label: string }[] = [
  { value: 'auto', label: devformatText.timestamp.unitAuto },
  { value: 'seconds', label: devformatText.timestamp.seconds },
  { value: 'milliseconds', label: devformatText.timestamp.milliseconds },
];

const selectClass =
  'border-transparent bg-input/50 h-10 w-auto max-w-full rounded-2xl border px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30';

export function TimestampPanel({ active }: { active: boolean }) {
  const clock = useClock(active);
  const [unit, setUnit] = useState<TimestampUnit>('auto');
  const [zoneChoice, setZoneChoice] = useState<ZoneChoice>('local');
  const zone = useResolvedZone(zoneChoice);
  const [raw, setRaw] = useState('');
  const [dateValue, setDateValue] = useState('');
  const toDate = timestampToZoned(raw, unit, zone.id);
  const toStamp = dateOutcome(dateValue, zone.id);
  const primary = primaryResult(toDate, toStamp);
  const rawReady = raw.trim().length > 0 && toDate.ok && toDate.iso.length > 0;
  const stampReady =
    dateValue.trim().length > 0 &&
    toStamp != null &&
    toStamp.ok &&
    toStamp.seconds.length > 0;
  useProcessedAction(
    'timestamp',
    rawReady || stampReady,
    `${unit}:${zoneChoice}:${raw.length}:${dateValue.length}`,
  );
  return (
    <div className="flex flex-col gap-8">
      <NowBar clock={clock} />
      <TimestampSettings
        unit={unit}
        zoneChoice={zoneChoice}
        localLabel={zone.label}
        onUnit={setUnit}
        onZone={setZoneChoice}
      />
      <ActionBar
        actions={[
          {
            label: devformatText.sample,
            onClick: () => setRaw(timestampSample),
          },
          {
            label: devformatText.copyResult,
            copyText: primary,
            disabled: primary.length === 0,
            primary: true,
          },
          {
            label: devformatText.clear,
            onClick: () => {
              setRaw('');
              setDateValue('');
            },
            disabled: raw.length === 0 && dateValue.length === 0,
          },
        ]}
      />
      <ToDateSection raw={raw} outcome={toDate} onRaw={setRaw} />
      <ToStampSection
        value={dateValue}
        outcome={toStamp}
        onValue={setDateValue}
      />
    </div>
  );
}

function NowBar({ clock }: { clock: Clock }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="text-sm font-medium">{devformatText.timestamp.now}</span>
      <ClockReadout
        label={devformatText.timestamp.seconds}
        value={clock.seconds}
      />
      <ClockReadout
        label={devformatText.timestamp.milliseconds}
        value={clock.milliseconds}
      />
      <Button type="button" variant="outline" size="sm" onClick={clock.toggle}>
        {clock.paused
          ? devformatText.timestamp.resume
          : devformatText.timestamp.pause}
      </Button>
    </div>
  );
}

function ClockReadout({ label, value }: { label: string; value: string }) {
  const shown = value.length > 0 ? value : devformatText.timestamp.pending;
  return (
    <span className="flex items-center gap-2">
      <span className="text-muted-foreground text-sm">{label}</span>
      <span className="font-mono text-base whitespace-nowrap tabular-nums">
        {shown}
      </span>
      <CopyButton
        text={value}
        idle={devformatText.copy}
        name={`当前${label}`}
        size="sm"
      />
    </span>
  );
}

function TimestampSettings({
  unit,
  zoneChoice,
  localLabel,
  onUnit,
  onZone,
}: {
  unit: TimestampUnit;
  zoneChoice: ZoneChoice;
  localLabel: string;
  onUnit: (unit: TimestampUnit) => void;
  onZone: (zone: ZoneChoice) => void;
}) {
  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
      <Field className="w-auto">
        <FieldLabel>{devformatText.timestamp.unitLabel}</FieldLabel>
        <ChoiceGroup
          label={devformatText.timestamp.unitLabel}
          value={unit}
          options={unitOptions}
          onChange={onUnit}
        />
      </Field>
      <Field className="w-auto">
        <FieldLabel htmlFor="devformat-zone">
          {devformatText.timestamp.zoneLabel}
        </FieldLabel>
        <ControlSlot>
          <select
            id="devformat-zone"
            className={cn(selectClass, 'h-9')}
            value={zoneChoice}
            onChange={(event) => {
              const next = event.currentTarget.value;
              if (isZoneChoice(next)) onZone(next);
            }}
          >
            <option value="local">{localLabel}</option>
            {namedTimeZones.map((zone) => (
              <option key={zone} value={zone}>
                {devformatText.timestamp.zones[zone]}
              </option>
            ))}
          </select>
        </ControlSlot>
      </Field>
    </div>
  );
}

function ToDateSection({
  raw,
  outcome,
  onRaw,
}: {
  raw: string;
  outcome: TimestampToDate;
  onRaw: (value: string) => void;
}) {
  const iso = outcome.ok ? outcome.iso : '';
  const readable = outcome.ok ? outcome.readable : '';
  const error = timestampError(outcome);
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-medium">{devformatText.timestamp.toDate}</h2>
      <Field>
        <FieldLabel htmlFor="timestamp-raw">
          {devformatText.timestamp.rawLabel}
        </FieldLabel>
        <Input
          id="timestamp-raw"
          className="font-mono"
          value={raw}
          placeholder={devformatText.timestamp.placeholder}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={error != null || undefined}
          aria-describedby={error ? 'timestamp-raw-error' : undefined}
          onChange={(event) => onRaw(event.currentTarget.value)}
        />
      </Field>
      {error ? (
        <p id="timestamp-raw-error" className="text-destructive text-sm">
          {error}
        </p>
      ) : null}
      <ResultLine
        label={devformatText.timestamp.iso}
        copyName={`${devformatText.timestamp.toDate}的 ${devformatText.timestamp.iso}`}
        value={iso}
      />
      <ResultLine label={devformatText.timestamp.readable} value={readable} />
    </section>
  );
}

function ToStampSection({
  value,
  outcome,
  onValue,
}: {
  value: string;
  outcome: DateToTimestamp | null;
  onValue: (value: string) => void;
}) {
  const seconds = outcome?.ok ? outcome.seconds : '';
  const milliseconds = outcome?.ok ? outcome.milliseconds : '';
  const iso = outcome?.ok ? outcome.iso : '';
  const error =
    outcome && !outcome.ok
      ? devformatText.timestamp.errors[outcome.code]
      : null;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-medium">
        {devformatText.timestamp.toTimestamp}
      </h2>
      <Field>
        <FieldLabel htmlFor="timestamp-date">
          {devformatText.timestamp.dateLabel}
        </FieldLabel>
        <input
          id="timestamp-date"
          type="datetime-local"
          step="1"
          className={`${selectClass} font-mono`}
          value={value}
          aria-invalid={error != null || undefined}
          aria-describedby={error ? 'timestamp-date-error' : undefined}
          onChange={(event) => onValue(event.currentTarget.value)}
        />
      </Field>
      {error ? (
        <p id="timestamp-date-error" className="text-destructive text-sm">
          {error}
        </p>
      ) : null}
      <ResultLine label={devformatText.timestamp.seconds} value={seconds} />
      <ResultLine
        label={devformatText.timestamp.milliseconds}
        value={milliseconds}
      />
      <ResultLine
        label={devformatText.timestamp.iso}
        copyName={`${devformatText.timestamp.toTimestamp}的 ${devformatText.timestamp.iso}`}
        value={iso}
      />
    </section>
  );
}

type Clock = {
  paused: boolean;
  seconds: string;
  milliseconds: string;
  toggle: () => void;
};

function useClock(active: boolean): Clock {
  const [paused, setPaused] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!active || paused) return undefined;
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
  }, [active, paused]);
  const parts = now == null ? null : unixParts(now);
  return {
    paused,
    seconds: parts?.seconds ?? '',
    milliseconds: parts?.milliseconds ?? '',
    toggle: () => {
      if (!paused) setNow(Date.now());
      setPaused((current) => !current);
    },
  };
}

function useResolvedZone(choice: ZoneChoice): { id: string; label: string } {
  const [localName, setLocalName] = useState<string | null>(null);
  useEffect(() => {
    setLocalName(Intl.DateTimeFormat().resolvedOptions().timeZone);
  }, []);
  if (choice === 'local') {
    return {
      id: localName ?? 'UTC',
      label: localName
        ? devformatText.timestamp.localZone(localName)
        : devformatText.timestamp.zones.local,
    };
  }
  return { id: choice, label: devformatText.timestamp.zones[choice] };
}

function dateOutcome(value: string, timeZone: string): DateToTimestamp | null {
  if (value.trim() === '') return null;
  const parts = partsFromLocalValue(value);
  if (!parts) return { ok: false, code: 'invalid-date' };
  return zonedToTimestamp(parts, timeZone);
}

function timestampError(outcome: TimestampToDate): string | null {
  if (outcome.ok || outcome.code === 'empty') return null;
  return devformatText.timestamp.errors[outcome.code];
}

function primaryResult(
  toDate: TimestampToDate,
  toStamp: DateToTimestamp | null,
): string {
  if (toDate.ok) return toDate.iso;
  if (toStamp?.ok) return toStamp.iso;
  return '';
}

function isZoneChoice(value: string): value is ZoneChoice {
  return value === 'local' || namedTimeZones.some((zone) => zone === value);
}
