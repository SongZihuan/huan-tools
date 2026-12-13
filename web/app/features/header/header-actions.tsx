import { ArrowUpRight, Check, Share, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Button } from '#/components/ui/button.tsx';
import { toolIdentityByPathname } from '#/features/tools/index.ts';
import { SHARE_COPY_FEEDBACK_MS, sharePage } from '#/lib/share-page.ts';
import { linkForHost } from '#/lib/site-link.ts';
import config from '#config' with { type: 'json' };
import {
  type SaveHeaderIntent,
  saveHeaderIntent,
  saveHeaderState,
  whenFavoritesVisible,
} from './save-intent.ts';
import { headerText } from './text.ts';
import {
  toggleFavorite,
  useFavoriteIds,
  useFavoritesVisible,
  useSavedFilterActive,
} from './use-favorites.ts';

const AUTHOR_HOST = 'song-zh.com';

export function HeaderActions() {
  return (
    <>
      <AuthorHomeLink />
      <SharePageButton />
      <SaveHeaderButton />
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

function SaveHeaderButton() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const visible = useFavoritesVisible();
  const ids = useFavoriteIds();
  const tool = toolIdentityByPathname(pathname);
  const [hint, showHint] = useTimedNotice(SHARE_COPY_FEEDBACK_MS);
  const intent = saveHeaderIntent({
    onTool: tool !== undefined,
    onHome: pathname === '/',
    filtering: useSavedFilterActive(search),
    favoriteCount: ids.length,
  });
  const state = saveHeaderState({
    intent,
    toolTitle: tool?.title ?? null,
    toolSaved: tool ? ids.includes(tool.id) : false,
  });
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-pressed={state.pressed}
        aria-label={state.name}
        className={state.pressed ? undefined : 'text-muted-foreground'}
        onClick={() => {
          whenFavoritesVisible(visible, () => {
            runSaveAction({
              intent,
              toolId: tool?.id,
              navigate,
              showHint,
            });
          });
        }}
      >
        <Star
          aria-hidden
          className={state.pressed ? 'fill-current' : undefined}
        />
        <span aria-hidden className="max-sm:sr-only">
          {state.visible}
        </span>
      </Button>
      {hint ? <SaveHint message={hint} /> : null}
    </>
  );
}

function SaveHint({ message }: { message: string }) {
  return (
    <p
      role="status"
      className="border-border bg-popover text-popover-foreground pointer-events-none absolute top-full right-0 z-30 mt-2 w-64 rounded-2xl border px-3 py-2 text-left text-sm shadow-sm"
    >
      {message}
    </p>
  );
}

function runSaveAction(input: {
  intent: SaveHeaderIntent;
  toolId: string | undefined;
  navigate: (
    to: { pathname: string; search: string },
    options: { preventScrollReset: boolean },
  ) => void;
  showHint: (notice: string) => void;
}): void {
  if (input.intent === 'toggle-tool' && input.toolId) {
    toggleFavorite(input.toolId, true);
    return;
  }
  if (input.intent === 'hint') {
    input.showHint(headerText.saveHint);
    return;
  }
  input.navigate(
    { pathname: '/', search: input.intent === 'filter-off' ? '' : '?saved=1' },
    { preventScrollReset: input.intent !== 'open-saved' },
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
