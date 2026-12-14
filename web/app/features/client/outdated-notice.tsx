import { useEffect, useState } from 'react';
import { Button } from '#/components/ui/button.tsx';
import { API_OUTDATED_EVENT } from '#/lib/api.ts';
import { clientText } from './text.ts';

export function ApiOutdatedNotice() {
  const [outdated, setOutdated] = useState(false);
  useEffect(() => {
    const onOutdated = () => setOutdated(true);
    window.addEventListener(API_OUTDATED_EVENT, onOutdated);
    return () => window.removeEventListener(API_OUTDATED_EVENT, onOutdated);
  }, []);
  if (!outdated) return null;
  return (
    <div
      className="border-border bg-muted fixed inset-x-4 bottom-4 z-10 mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-xl border px-4 py-3"
      role="status"
    >
      <p className="text-base">{clientText.outdated}</p>
      <Button type="button" onClick={() => window.location.reload()}>
        {clientText.reload}
      </Button>
    </div>
  );
}
