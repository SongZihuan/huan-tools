import { useState } from 'react';
import { Button } from '#/components/ui/button.tsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog.tsx';
import { devformatText } from './text.ts';

export type CopyStatus = 'copied' | 'failed' | 'empty';

export function useCopy(): {
  status: CopyStatus | null;
  copy: (text: string) => Promise<void>;
  close: () => void;
} {
  const [status, setStatus] = useState<CopyStatus | null>(null);
  return {
    status,
    copy: async (text) => {
      setStatus(await writeClipboard(text));
    },
    close: () => setStatus(null),
  };
}

export function CopyNotice({
  status,
  onClose,
}: {
  status: CopyStatus | null;
  onClose: () => void;
}) {
  const content = status ? devformatText.copyNotice[status] : null;
  return (
    <Dialog
      open={content != null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{content?.title ?? ''}</DialogTitle>
          <DialogDescription>{content?.detail ?? ''}</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

export function CopyButton({
  label,
  text,
  onCopy,
}: {
  label: string;
  text: string;
  onCopy: (text: string) => void;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={text.length === 0}
      aria-label={devformatText.copyNamed(label)}
      onClick={() => onCopy(text)}
    >
      {devformatText.copy}
    </Button>
  );
}

async function writeClipboard(text: string): Promise<CopyStatus> {
  if (text.length === 0) return 'empty';
  try {
    if (!navigator.clipboard?.writeText) return 'failed';
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}
