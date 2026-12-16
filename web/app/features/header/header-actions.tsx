import { ArrowUpRight, Check, Share } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { Button } from '#/components/ui/button.tsx';
import { SHARE_COPY_FEEDBACK_MS, sharePage } from '#/lib/share-page.ts';
import { linkForHost, withReferralTracking } from '#/lib/site-link.ts';
import config from '#config' with { type: 'json' };
import {
  acceptShareNotice,
  type ShareNotice,
  shareNotice,
} from './share-notice.ts';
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
      render={
        <a
          href={withReferralTracking(link.href, 'header')}
          data-outbound-placement="header"
          target="_blank"
          rel="noopener"
        />
      }
    >
      <ArrowUpRight aria-hidden />
      <span aria-hidden className="max-sm:sr-only">
        {link.label}
      </span>
    </Button>
  );
}

function SharePageButton() {
  const { pathname, search, key } = useLocation();
  const route = `${pathname}${search}${key}`;
  const [notice, showNotice] = useTimedNotice(SHARE_COPY_FEEDBACK_MS, route);
  const request = useRef(0);
  const routeSeen = useRef(route);
  if (routeSeen.current !== route) {
    routeSeen.current = route;
    request.current += 1;
  }
  useEffect(() => {
    return () => {
      request.current += 1;
    };
  }, []);
  const label = notice?.visible ?? headerText.share;
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={label}
        onClick={() => {
          const current = ++request.current;
          void shareCurrentPage((next) => {
            if (!acceptShareNotice(current, request.current)) return;
            showNotice(next);
          });
        }}
      >
        {notice?.visible === headerText.copied ? (
          <Check aria-hidden />
        ) : (
          <Share aria-hidden />
        )}
        <span aria-hidden className={notice ? undefined : 'max-sm:sr-only'}>
          {label}
        </span>
      </Button>
      <p
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {notice?.status ?? ''}
      </p>
    </>
  );
}

async function shareCurrentPage(
  showNotice: (notice: ShareNotice) => void,
): Promise<void> {
  const canShare = typeof navigator.share === 'function';
  const outcome = await sharePage(
    { title: document.title, url: window.location.href },
    browserShareApi(canShare),
  );
  const next = shareNotice(outcome, canShare);
  if (next) showNotice(next);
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

function useTimedNotice(
  ms: number,
  route: string,
): [ShareNotice | null, (notice: ShareNotice) => void] {
  const [notice, setNotice] = useState<ShareNotice | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [seen, setSeen] = useState(route);
  if (seen !== route) {
    setSeen(route);
    setNotice(null);
  }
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
