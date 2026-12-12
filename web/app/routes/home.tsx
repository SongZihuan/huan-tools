import type { LucideIcon } from 'lucide-react';
import { CloudOff, LockOpen, Zap } from 'lucide-react';
import { useState } from 'react';
import { ToolLinkCard } from '#/components/layout/index.ts';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx';
import { Input } from '#/components/ui/input.tsx';
import { toolPath, toolsMatching } from '#/features/tools/index.ts';
import { homePublicPage, pageMeta } from '#/lib/site-meta.ts';
import { homeText } from './text.ts';

const benefitIcons: Record<string, LucideIcon> = {
  local: CloudOff,
  instant: Zap,
  free: LockOpen,
};

export function meta() {
  return pageMeta(homePublicPage());
}

export default function Home() {
  const [query, setQuery] = useState('');
  const matched = toolsMatching(query);
  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          {homeText.title}
        </h1>
        <p className="text-muted-foreground max-w-xl text-base">
          {homeText.subtitle}
        </p>
        <Input
          type="search"
          value={query}
          placeholder={homeText.searchPlaceholder}
          aria-label={homeText.searchLabel}
          className="max-w-md"
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
      </section>
      {matched.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {matched.map((tool) => (
            <li key={tool.id}>
              <ToolLinkCard
                href={toolPath(tool)}
                title={tool.title}
                description={tool.description}
                icon={tool.icon}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground text-base">
          {homeText.searchEmpty}
        </p>
      )}
      <section className="flex flex-col gap-4">
        <h2 className="font-heading text-xl font-semibold">
          {homeText.whyHeading}
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {homeText.benefits.map((benefit) => (
            <li key={benefit.id}>
              <BenefitCard
                title={benefit.title}
                description={benefit.description}
                icon={benefitIcons[benefit.id] ?? CloudOff}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function BenefitCard({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <Card className="h-full">
      <CardHeader>
        <Icon className="text-primary size-5" />
        <CardTitle>{title}</CardTitle>
        <CardDescription className="text-base">{description}</CardDescription>
      </CardHeader>
    </Card>
  );
}
