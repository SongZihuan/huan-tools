import { ArrowUpRight, Check, Share } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '#/components/ui/button.tsx';
import { SHARE_COPY_FEEDBACK_MS, sharePage } from '#/lib/share-page.ts';
import { linkForHost } from '#/lib/site-link.ts';
import config from '#config' with { type: 'json' };
import { headerText } from './text.ts';

const AUTHOR_HOST = 'song-zh.com';

export function HeaderActions() {
  return (
    <>
      <AuthorHomeLink />
      <SharePageButton />
    </>
  );
}

function AuthorHomeLink() {
  const link = linkForHost(config.site.links, AUTHOR_HOST);
  if (!link) return null;
  return (
    <Button
      nativeButton={false}
      variant="ghost"
      size="sm"
      aria-label={link.label}
      render={<a href={link.href} target="_blank" rel="noopener noreferrer" />}
    >
      <ArrowUpRight aria-hidden />
      <span aria-hidden className="max-sm:sr-only">
        {link.label}
      </span>
    </Button>
  );
}

function SharePageButton() {
  const [notice, showNotice] = useTimedNotice(SHARE_COPY_FEEDBACK_MS);
  const label = notice ?? headerText.share;
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      aria-live="polite"
      aria-label={label}
      onClick={() => {
        void shareCurrentPage(showNotice);
      }}
    >
      {notice === headerText.copied ? (
        <Check aria-hidden />
      ) : (
        <Share aria-hidden />
      )}
      <span aria-hidden className={notice ? undefined : 'max-sm:sr-only'}>
        {label}
      </span>
    </Button>
  );
}

async function shareCurrentPage(
  showNotice: (notice: string) => void,
): Promise<void> {
  const canShare = typeof navigator.share === 'function';
  const outcome = await sharePage(
    { title: document.title, url: window.location.href },
    browserShareApi(canShare),
  );
  if (outcome === 'copied') showNotice(headerText.copied);
  if (outcome === 'unavailable' && !canShare) showNotice(headerText.copyFailed);
}

function browserShareApi(canShare: boolean) {
  const write = navigator.clipboard?.writeText?.bind(navigator.clipboard);
  return {
    share: canShare
      ? (data: { title: string; url: string }) => navigator.share(data)
      : undefined,
    writeText:
      typeof write === 'function' ? (value: string) => write(value) : undefined,
  };
}

function useTimedNotice(ms: number): [string | null, (notice: string) => void] {
  const [notice, setNotice] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (attempt === 0) return undefined;
    const id = window.setTimeout(() => setNotice(null), ms);
    return () => window.clearTimeout(id);
  }, [attempt, ms]);
  return [
    notice,
    (next) => {
      setNotice(next);
      setAttempt((current) => current + 1);
    },
  ];
}
