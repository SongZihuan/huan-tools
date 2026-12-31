import { Link } from 'react-router';
import { siteCopyright } from '#/lib/copyright.ts';
import { withReferralTracking } from '#/lib/site-link.ts';
import config from '#config' with { type: 'json' };

const footerLinks = config.site.links.flatMap((link, index) =>
  index === 0 ? [link, ...config.site.footerOnlyLinks] : [link],
);

export function SiteFooter() {
  return (
    <footer className="border-border bg-background mt-auto border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="text-muted-foreground text-sm">{siteCopyright}</p>
          <nav className="flex flex-wrap gap-4">
            <Link to="/privacy/" className="text-muted-foreground text-sm">
              {config.site.pages.privacy}
            </Link>
            <Link to="/terms/" className="text-muted-foreground text-sm">
              {config.site.pages.terms}
            </Link>
          </nav>
        </div>
        <nav className="flex flex-wrap gap-4">
          {footerLinks.map((link) => (
            <a
              key={link.href}
              href={withReferralTracking(link.href, 'footer')}
              data-outbound-placement="footer"
              className="text-muted-foreground text-sm"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
