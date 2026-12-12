import { useEffect, useState } from 'react';
import { Button } from '#/components/ui/button.tsx';
import { track } from '#/features/analytics/index.ts';
import { devformatText } from './text.ts';

const COPY_FEEDBACK_MS = 2000;

export function CopyButton({
  text,
  idle,
  name,
  variant = 'outline',
  size = 'default',
  disabled = false,
}: {
  text: string;
  idle: string;
  name?: string;
  variant?: 'default' | 'outline';
  size?: 'default' | 'sm';
  disabled?: boolean;
}) {
  const [notice, setNotice] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (attempt === 0) return undefined;
    const id = window.setTimeout(() => setNotice(null), COPY_FEEDBACK_MS);
    return () => window.clearTimeout(id);
  }, [attempt]);
  const shown = notice ?? idle;
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={disabled || text.length === 0}
      aria-live="polite"
      aria-label={notice ?? (name ? devformatText.copyNamed(name) : idle)}
      onClick={() => {
        void rememberCopy(text, setNotice, () =>
          setAttempt((current) => current + 1),
        );
      }}
    >
      {shown}
    </Button>
  );
}

async function rememberCopy(
  text: string,
  setNotice: (notice: string) => void,
  bump: () => void,
): Promise<void> {
  const copied = await writeClipboard(text);
  if (copied) track('tool_downloaded', { tool: 'devformat', kind: 'copy' });
  setNotice(copied ? devformatText.copied : devformatText.copyFailed);
  bump();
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
