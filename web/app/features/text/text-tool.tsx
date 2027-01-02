import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '#/components/ui/button.tsx';
import { Field, FieldLabel } from '#/components/ui/field.tsx';
import { Tabs, TabsList, TabsTrigger } from '#/components/ui/tabs.tsx';
import { track } from '#/features/analytics/index.ts';
import { type CleanAction, cleanActions } from './core/clean.ts';
import { countText } from './core/stats.ts';
import {
  applyClean,
  clearSnapshot,
  createSnapshot,
  replaceText,
  undoSnapshot,
} from './edit.ts';
import { type TextFocus, textFocuses, textToolText } from './text.ts';

const PROCESS_GAP_MS = 800;
const COPY_FEEDBACK_MS = 2000;

export function TextTool({
  focus: initialFocus = 'count',
  focusHref,
}: {
  focus?: TextFocus;
  focusHref?: (focus: TextFocus) => string;
}) {
  const [focus, setFocus] = useState<TextFocus>(initialFocus);
  const [snapshot, setSnapshot] = useState(() => createSnapshot(''));
  const text = snapshot.text;
  const stats = countText(text);
  const processed = useRef(false);
  const [copyNotice, setCopyNotice] = useState<string | null>(null);
  const [copyAttempt, setCopyAttempt] = useState(0);

  useEffect(() => {
    setFocus(initialFocus);
  }, [initialFocus]);

  useEffect(() => {
    track('tool_opened', { tool: 'text' });
  }, []);

  useEffect(() => {
    if (text.length === 0 || processed.current) return undefined;
    const id = window.setTimeout(() => {
      processed.current = true;
      track('tool_processed', { tool: 'text', action: 'count' });
    }, PROCESS_GAP_MS);
    return () => window.clearTimeout(id);
  }, [text]);

  useEffect(() => {
    if (copyAttempt === 0) return undefined;
    const id = window.setTimeout(() => setCopyNotice(null), COPY_FEEDBACK_MS);
    return () => window.clearTimeout(id);
  }, [copyAttempt]);

  function apply(action: CleanAction) {
    setSnapshot((current) => applyClean(current, action));
    track('tool_processed', { tool: 'text', action: 'clean' });
  }

  async function copy() {
    const copied = await writeClipboard(text);
    if (copied) track('tool_downloaded', { tool: 'text', kind: 'copy' });
    setCopyNotice(copied ? textToolText.copied : textToolText.copyFailed);
    setCopyAttempt((current) => current + 1);
  }

  const items = [
    [textToolText.words, String(stats.words)],
    [textToolText.characters, String(stats.characters)],
    [textToolText.lines, String(stats.lines)],
    [textToolText.paragraphs, String(stats.paragraphs)],
    [textToolText.reading, textToolText.readingValue(stats.readingMinutes)],
  ] as const;

  return (
    <div className="flex flex-col gap-6">
      <Tabs
        value={focus}
        onValueChange={
          focusHref
            ? undefined
            : (value) => {
                if (isTextFocus(value)) setFocus(value);
              }
        }
        className="gap-4"
      >
        <TabsList className="h-auto max-w-full flex-wrap">
          {textFocuses.map((item) => (
            <TabsTrigger
              key={item}
              value={item}
              nativeButton={focusHref ? false : undefined}
              className="px-3"
              render={
                focusHref ? (
                  <Link to={focusHref(item)} preventScrollReset />
                ) : undefined
              }
            >
              {textToolText.features[item]}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {items.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1">
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className="font-heading text-xl font-semibold tabular-nums">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <Field>
        <FieldLabel htmlFor="text-input">{textToolText.input}</FieldLabel>
        <textarea
          id="text-input"
          className="border-border bg-input/50 min-h-64 w-full resize-y rounded-[min(var(--radius-4xl),24px)] border px-4 py-3 text-base leading-relaxed outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 lg:min-h-80"
          value={text}
          spellCheck={false}
          onChange={(event) =>
            setSnapshot(replaceText(event.currentTarget.value))
          }
        />
      </Field>
      <div className="flex flex-wrap gap-2">
        {cleanActions.map((action) => (
          <Button
            key={action}
            type="button"
            variant="outline"
            disabled={text.length === 0}
            onClick={() => apply(action)}
          >
            {textToolText.actions[action]}
          </Button>
        ))}
        <Button
          type="button"
          disabled={text.length === 0}
          aria-live="polite"
          onClick={() => void copy()}
        >
          {copyNotice ?? textToolText.copy}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={text.length === 0}
          onClick={() => setSnapshot((current) => clearSnapshot(current))}
        >
          {textToolText.clear}
        </Button>
        {snapshot.previous !== null ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => setSnapshot((current) => undoSnapshot(current))}
          >
            {textToolText.undo}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function isTextFocus(value: unknown): value is TextFocus {
  return textFocuses.some((item) => item === value);
}

async function writeClipboard(text: string): Promise<boolean> {
  if (text.length === 0) return false;
  try {
    if (!navigator.clipboard?.writeText) return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
