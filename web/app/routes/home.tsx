import { Link } from 'react-router';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx';
import { toolPath, tools } from '#/features/tools/index.ts';
import { homePublicPage, pageMeta } from '#/lib/site-meta.ts';

export function meta() {
  return pageMeta(homePublicPage());
}

export default function Home() {
  const page = homePublicPage();
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          {page.title}
        </h1>
        <p className="text-muted-foreground text-base">{page.description}</p>
      </header>
      <ul className="grid gap-4">
        {tools.map((tool) => (
          <li key={tool.id}>
            <Link to={toolPath(tool)} className="block rounded-2xl">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{tool.title}</CardTitle>
                  <CardDescription className="text-base">
                    {tool.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
