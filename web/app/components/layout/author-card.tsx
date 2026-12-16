import { Button } from '#/components/ui/button.tsx';
import { linkForHost, withReferralTracking } from '#/lib/site-link.ts';
import config from '#config' with { type: 'json' };
import { layoutText } from './text.ts';

const mainSiteLink = linkForHost(config.site.links, 'song-zh.com');
const xLink = linkForHost(config.site.links, 'x.com');
const appLaunchLink = config.site.footerOnlyLinks.find(
  (link) => link.label === layoutText.appLaunch,
);

export function AuthorCard() {
  return (
    <section
      aria-labelledby="author-card-name"
      className="border-border bg-card flex min-w-0 flex-col gap-5 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div className="flex min-w-0 items-center gap-4">
        <img
          src={config.site.avatar}
          alt=""
          width={56}
          height={56}
          className="size-14 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0">
          <h2
            id="author-card-name"
            className="font-heading text-lg font-semibold"
          >
            {config.site.owner}
          </h2>
          <p className="text-muted-foreground text-sm">
            {layoutText.authorDescription}
          </p>
        </div>
      </div>
      <nav
        aria-label={layoutText.authorLinksLabel}
        className="flex flex-wrap gap-2"
      >
        {mainSiteLink ? (
          <Button
            nativeButton={false}
            variant="outline"
            size="sm"
            render={
              <a
                href={withReferralTracking(mainSiteLink.href, 'author_card')}
                data-outbound-placement="author_card"
              />
            }
          >
            {layoutText.mainSite}
          </Button>
        ) : null}
        {xLink ? (
          <Button
            nativeButton={false}
            variant="outline"
            size="sm"
            render={
              <a href={xLink.href} data-outbound-placement="author_card" />
            }
          >
            {layoutText.x}
          </Button>
        ) : null}
        {appLaunchLink ? (
          <Button
            nativeButton={false}
            variant="outline"
            size="sm"
            render={
              <a
                href={appLaunchLink.href}
                data-outbound-placement="author_card"
              />
            }
          >
            {layoutText.appLaunch}
          </Button>
        ) : null}
      </nav>
    </section>
  );
}
