import { useEffect, useState } from 'react';
import { Button } from '#/components/ui/button.tsx';
import { PRELOAD_PROMPT_EVENT, PRELOAD_PROMPT_KEY } from './preload.ts';
import { clientText } from './text.ts';

function promptStored(): boolean {
  if (typeof sessionStorage === 'undefined') return false;
  return sessionStorage.getItem(PRELOAD_PROMPT_KEY) === '1';
}

export function PreloadNotice() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const show = () => setVisible(promptStored());
    show();
    window.addEventListener(PRELOAD_PROMPT_EVENT, show);
    return () => window.removeEventListener(PRELOAD_PROMPT_EVENT, show);
  }, []);
  if (!visible) return null;
  return (
    <div
      className="border-border bg-muted fixed inset-x-4 bottom-4 z-10 mx-auto flex max-w-3xl items-center justify-between gap-4 rounded-xl border px-4 py-3"
      role="status"
    >
      <p className="text-base">{clientText.reloadFailed}</p>
      <Button
        type="button"
        onClick={() => {
          sessionStorage.removeItem(PRELOAD_PROMPT_KEY);
          window.location.reload();
        }}
      >
        {clientText.reload}
      </Button>
    </div>
  );
}
