import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  Braces,
  CloudOff,
  Image,
  LockOpen,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '#/components/ui/badge.tsx';
import { Button } from '#/components/ui/button.tsx';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx';
import { toolPath, tools } from '#/features/tools/index.ts';
import { homePublicPage, pageMeta } from '#/lib/site-meta.ts';
import { cn } from '#/lib/utils.ts';
import { homeText } from './text.ts';

const toolIcons: Record<string, LucideIcon> = {
  image: Image,
  devformat: Braces,
};

const benefitIcons: Record<string, LucideIcon> = {
  local: CloudOff,
  instant: Zap,
  free: LockOpen,
};

export function meta() {
  return pageMeta(homePublicPage());
}

export default function Home() {
  const imageTool = tools.find((tool) => tool.id === 'image');
  const devformatTool = tools.find((tool) => tool.id === 'devformat');
  return (
    <div className="flex flex-col gap-16">
      <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="flex flex-col items-start gap-6">
          <h1 className="font-heading text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
            <span className="block">{homeText.headlineLead}</span>
            <span className="block">{homeText.headlineTail}</span>
          </h1>
          <p className="text-muted-foreground max-w-md text-base">
            {homeText.subtitle}
          </p>
          <div className="flex flex-wrap gap-3">
            {imageTool ? (
              <Button
                nativeButton={false}
                size="lg"
                render={<Link to={toolPath(imageTool)} />}
              >
                {homeText.primaryAction}
                <ArrowRight data-icon="inline-end" />
              </Button>
            ) : null}
            {devformatTool ? (
              <Button
                nativeButton={false}
                variant="outline"
                size="lg"
                render={<Link to={toolPath(devformatTool)} />}
              >
                {homeText.secondaryAction}
              </Button>
            ) : null}
          </div>
        </div>
        <HomePreview />
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="font-heading text-xl font-semibold">
          {homeText.toolsHeading}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tools.map((tool) => (
            <li key={tool.id}>
              <ToolCard
                href={toolPath(tool)}
                title={tool.title}
                description={tool.description}
                icon={toolIcons[tool.id] ?? Image}
              />
            </li>
          ))}
        </ul>
      </section>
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

function HomePreview() {
  const preview = homeText.preview;
  return (
    <Card className="gap-0 py-0">
      <div className="border-border flex items-center gap-3 border-b px-4 py-3">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="bg-border size-2.5 rounded-full" />
          <span className="bg-border size-2.5 rounded-full" />
          <span className="bg-border size-2.5 rounded-full" />
        </div>
        <p className="bg-muted text-muted-foreground min-w-0 flex-1 truncate rounded-2xl px-3 py-1 text-center text-sm">
          {preview.address}
        </p>
      </div>
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <PreviewShot
            label={preview.beforeLabel}
            size={preview.beforeSize}
            muted
          />
          <ArrowRight
            className="text-muted-foreground size-4"
            aria-hidden="true"
          />
          <PreviewShot label={preview.afterLabel} size={preview.afterSize} />
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-muted-foreground text-sm">{preview.note}</p>
          <Badge>{preview.savings}</Badge>
        </div>
      </div>
    </Card>
  );
}

function PreviewShot({
  label,
  size,
  muted = false,
}: {
  label: string;
  size: string;
  muted?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div
        className={cn(
          'relative aspect-[4/3] overflow-hidden rounded-xl',
          muted ? 'bg-muted' : 'bg-primary/10',
        )}
      >
        <div
          className={cn(
            'absolute inset-3 rounded-lg',
            muted
              ? 'bg-foreground/10'
              : 'from-primary/40 to-primary bg-gradient-to-br',
          )}
        />
      </div>
      <div className="flex flex-col">
        <span className="text-muted-foreground text-sm">{label}</span>
        <span className="font-heading text-base font-semibold">{size}</span>
      </div>
    </div>
  );
}

function ToolCard({
  href,
  title,
  description,
  icon: Icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <Link
      to={href}
      className="focus-visible:ring-ring block h-full rounded-[min(var(--radius-4xl),24px)] outline-none focus-visible:ring-3"
    >
      <Card className="hover:bg-muted/40 h-full">
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <span className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-2xl">
              <Icon className="size-5" />
            </span>
            <ArrowRight className="text-muted-foreground size-4" />
          </div>
          <CardTitle className="text-lg">{title}</CardTitle>
          <CardDescription className="text-base">{description}</CardDescription>
        </CardHeader>
      </Card>
    </Link>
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
