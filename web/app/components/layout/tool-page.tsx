import type { ReactNode } from 'react';
import { Link } from 'react-router';
import {
  relatedTools,
  type ToolDefinition,
  toolPath,
} from '#/features/tools/index.ts';
import { layoutText } from './text.ts';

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
          <ul className="flex flex-col gap-2">
            {others.map((item) => (
              <li key={item.id}>
                <Link to={toolPath(item)} className="text-primary text-base">
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
