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
import { AuthorCard } from './author-card.tsx';
import { layoutText } from './text.ts';

export function ToolPage({
  tool,
  currentPath = toolPath(tool),
  heading = tool.title,
  description = tool.description,
  usage,
  faqs,
  sectionIdPrefix = tool.slug,
  children,
}: {
  tool: ToolDefinition;
  currentPath?: string;
  heading?: string;
  description?: string;
  usage?: string;
  faqs?: readonly { readonly question: string; readonly answer: string }[];
  sectionIdPrefix?: string;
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
      {usage && faqs ? (
        <FeatureInformation
          prefix={sectionIdPrefix}
          usage={usage}
          faqs={faqs}
        />
      ) : null}
      <div className="mt-16 sm:mt-24">
        <AuthorCard />
      </div>
      <DiscoverBand tool={tool} currentPath={currentPath} />
    </article>
  );
}

function FeatureInformation({
  prefix,
  usage,
  faqs,
}: {
  prefix: string;
  usage: string;
  faqs: readonly { readonly question: string; readonly answer: string }[];
}) {
  return (
    <div className="mt-10 flex flex-col gap-10 sm:mt-12 sm:gap-12">
      <section aria-labelledby={`${prefix}-usage`}>
        <h2
          id={`${prefix}-usage`}
          className="font-heading text-2xl font-semibold tracking-tight"
        >
          {layoutText.usageHeading}
        </h2>
        <p className="text-muted-foreground mt-3 text-base leading-7">
          {usage}
        </p>
      </section>
      <section aria-labelledby={`${prefix}-faq`}>
        <h2
          id={`${prefix}-faq`}
          className="font-heading text-2xl font-semibold tracking-tight"
        >
          {layoutText.faqHeading}
        </h2>
        <dl className="divide-border mt-4 divide-y border-y">
          {faqs.map((item) => (
            <div key={item.question} className="py-5">
              <dt className="font-medium">{item.question}</dt>
              <dd className="text-muted-foreground mt-2 text-base leading-7">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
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
      </div>
    </section>
  );
}

function DiscoverLink({ href, label }: { href: string; label: string }) {
  return (
    <Button
      nativeButton={false}
      variant="outline"
      size="lg"
      className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
      render={<Link to={href} />}
    >
      {label}
    </Button>
  );
}
