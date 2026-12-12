import { Link, useLocation } from 'react-router';
import { cn } from '#/lib/utils.ts';
import config from '#config' with { type: 'json' };
import { layoutText } from './text.ts';

export function SiteHeader() {
  const home = useLocation().pathname === '/';
  return (
    <header className="border-border bg-background sticky top-0 z-20 border-b">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <img
            src={config.site.avatar}
            alt=""
            width={28}
            height={28}
            className="size-7 rounded-full"
          />
          <span className="font-heading truncate text-base font-semibold">
            {config.site.name}
          </span>
        </Link>
        <nav aria-label={layoutText.allTools}>
          <Link
            to="/"
            aria-current={home ? 'page' : undefined}
            className={cn(
              'text-sm',
              home ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {layoutText.allTools}
          </Link>
        </nav>
      </div>
    </header>
  );
}
