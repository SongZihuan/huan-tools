import type { ReactNode } from 'react';
import { Link } from 'react-router';
import config from '#config' with { type: 'json' };

export function SiteHeader({ actions }: { actions?: ReactNode }) {
  return (
    <header className="border-border bg-background sticky top-0 z-20 border-b">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-3">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <img
            src={config.site.avatar}
            alt=""
            width={28}
            height={28}
            className="size-7 shrink-0 rounded-full"
          />
          <span className="font-heading truncate text-base font-semibold">
            {config.site.name}
          </span>
        </Link>
        {actions ? (
          <div className="relative flex shrink-0 flex-nowrap items-center gap-0.5 sm:gap-1">
            {actions}
          </div>
        ) : null}
      </div>
    </header>
  );
}
