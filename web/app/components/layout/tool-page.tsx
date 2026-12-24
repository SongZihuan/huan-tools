import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '#/components/ui/button.tsx';
import {
  nextTool,
  otherToolLinks,
  type ToolDefinition,
  toolPath,
} from '#/features/tools/index.ts';
import { linkForHost, withReferralTracking } from '#/lib/site-link.ts';
import config from '#config' with { type: 'json' };
import { AuthorCard } from './author-card.tsx';
import { layoutText } from './text.ts';

export function ToolPage({
  tool,
  currentPath = toolPath(tool),
  heading = tool.title,
  description = tool.description,
  children,
}: {
  tool: ToolDefinition;
  currentPath?: string;
  heading?: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <article className="flex flex-col">
      <header className="flex flex-col gap-3 pt-12 sm:pt-16">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          {heading}
        </h1>
        <p className="text-muted-foreground text-base">{description}</p>
        <p className="text-sm">{layoutText.localProcessing}</p>
      </header>
      <div className="mt-10 sm:mt-12">{children}</div>
      <div className="mt-16 sm:mt-24">
        <AuthorCard />
      </div>
      <DiscoverBand tool={tool} currentPath={currentPath} />
    </article>
  );
}

function DiscoverBand({
  tool,
  currentPath,
}: {
  tool: ToolDefinition;
  currentPath: string;
}) {
  const next = nextTool(tool);
  const relatedTools = otherToolLinks([
    currentPath,
    ...(next ? [toolPath(next)] : []),
  ]);
  const mainSiteLink = linkForHost(config.site.links, 'song-zh.com');
  const discoverLinks = [...config.site.links, ...config.site.footerOnlyLinks];
  return (
    <section aria-labelledby="discover-more" className="mt-16 sm:mt-24">
      <div className="bg-primary text-primary-foreground flex flex-col items-center gap-6 rounded-2xl px-6 py-12 text-center sm:px-12 sm:py-16">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2
            id="discover-more"
            className="font-heading text-3xl font-semibold tracking-tight"
          >
            {layoutText.discoverTitle}
          </h2>
          <p className="text-base text-primary-foreground/80">
            {layoutText.discoverDescription}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {next ? (
            <Button
              nativeButton={false}
              size="lg"
              className="bg-primary-foreground text-primary hover:bg-primary-foreground/90"
              render={<Link to={toolPath(next)} />}
            >
              {next.title}
              <ArrowRight data-icon="inline-end" />
            </Button>
          ) : null}
          {relatedTools.map((item) => (
            <DiscoverLink key={item.path} href={item.path} label={item.title} />
          ))}
          <DiscoverLink href="/" label={layoutText.allTools} />
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {discoverLinks.map((link) => (
            <DiscoverLink
              key={link.href}
              href={withReferralTracking(link.href, 'discover')}
              label={
                link.href === mainSiteLink?.href
                  ? layoutText.mainSite
                  : link.label
              }
              placement="discover"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function DiscoverLink({
  href,
  label,
  placement,
}: {
  href: string;
  label: string;
  placement?: 'discover';
}) {
  const className =
    'border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground';
  if (href.startsWith('/')) {
    return (
      <Button
        nativeButton={false}
        variant="outline"
        size="lg"
        className={className}
        render={<Link to={href} />}
      >
        {label}
      </Button>
    );
  }
  return (
    <Button
      nativeButton={false}
      variant="outline"
      size="lg"
      className={className}
      render={<a href={href} data-outbound-placement={placement} />}
    >
      {label}
    </Button>
  );
}
