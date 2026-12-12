import { Link } from 'react-router';
import { toolPath, tools } from '#/features/tools/index.ts';
import config from '#config' with { type: 'json' };
import { layoutText } from './text.ts';

export function SiteHeader() {
  return (
    <header className="border-border bg-background sticky top-0 z-20 border-b">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link to="/" className="font-heading text-base font-semibold">
          {config.site.name}
        </Link>
        <nav aria-label={layoutText.toolsNav} className="flex flex-wrap gap-4">
          {tools.map((tool) => (
            <Link
              key={tool.id}
              to={toolPath(tool)}
              className="text-muted-foreground text-sm"
            >
              {tool.title}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
