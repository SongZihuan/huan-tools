import type { ReactNode } from 'react';
import { Button } from '#/components/ui/button.tsx';
import {
  relatedTools,
  type ToolDefinition,
  toolPath,
} from '#/features/tools/index.ts';
import config from '#config' with { type: 'json' };
import { layoutText } from './text.ts';
import { ToolLinkCard } from './tool-link-card.tsx';

export function ToolPage({
  tool,
  children,
}: {
  tool: ToolDefinition;
  children: ReactNode;
}) {
  const others = relatedTools(tool);
  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          {tool.title}
        </h1>
        <p className="text-muted-foreground text-base">{tool.description}</p>
        <p className="text-sm">{layoutText.localProcessing}</p>
      </header>
      <div>{children}</div>
      {others.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-heading text-lg font-semibold">
            {layoutText.relatedTools}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {others.map((item) => (
              <li key={item.id}>
                <ToolLinkCard
                  href={toolPath(item)}
                  title={item.title}
                  description={item.description}
                  icon={item.icon}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <BrandLinks />
    </article>
  );
}

function BrandLinks() {
  return (
    <section className="border-border flex flex-col gap-4 rounded-[min(var(--radius-4xl),24px)] border px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
      <h2 className="font-heading text-lg font-semibold">
        {layoutText.brandTitle}
      </h2>
      <div className="flex flex-wrap gap-2">
        {config.site.links.map((link) => (
          <Button
            key={link.href}
            nativeButton={false}
            variant="outline"
            render={<a href={link.href} />}
          >
            {link.label}
          </Button>
        ))}
      </div>
    </section>
  );
}
