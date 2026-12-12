import { useEffect, useState } from 'react';
import { Button } from '#/components/ui/button.tsx';
import {
  clearPreloadPrompt,
  isPreloadPromptVisible,
  PRELOAD_PROMPT_EVENT,
} from './preload.ts';
import { clientText } from './text.ts';

export function PreloadNotice() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const show = () => setVisible(isPreloadPromptVisible());
    show();
    window.addEventListener(PRELOAD_PROMPT_EVENT, show);
    return () => window.removeEventListener(PRELOAD_PROMPT_EVENT, show);
  }, []);
  if (!visible) return null;
  return (
    <div
      className="border-border bg-muted fixed inset-x-4 bottom-4 z-10 mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-xl border px-4 py-3"
      role="status"
    >
      <p className="text-base">{clientText.reloadFailed}</p>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            clearPreloadPrompt();
            setVisible(false);
          }}
        >
          {clientText.dismiss}
        </Button>
        <Button type="button" onClick={() => window.location.reload()}>
          {clientText.reload}
        </Button>
      </div>
    </div>
  );
}
