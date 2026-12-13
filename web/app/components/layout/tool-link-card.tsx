import { ArrowRight, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx';
import { cn } from '#/lib/utils.ts';

export function ToolLinkCard({
  href,
  title,
  description,
  icon: Icon,
  action,
}: {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  action?: ReactNode;
}) {
  return (
    <div className="relative h-full">
      <Link
        to={href}
        className="focus-visible:ring-ring block h-full rounded-[min(var(--radius-4xl),24px)] outline-none focus-visible:ring-3"
      >
        <Card className="hover:bg-muted/40 h-full [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(7)]">
          <CardHeader>
            <div
              className={cn(
                'flex items-center justify-between gap-3',
                action ? 'pr-8' : undefined,
              )}
            >
              <span className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-2xl">
                <Icon className="size-5" />
              </span>
              <ArrowRight className="text-muted-foreground size-4" />
            </div>
            <CardTitle className="text-lg">{title}</CardTitle>
            <CardDescription className="text-base">
              {description}
            </CardDescription>
          </CardHeader>
        </Card>
      </Link>
      {action ? (
        <div className="absolute top-6 right-6 z-10 sm:top-7 sm:right-7">
          {action}
        </div>
      ) : null}
    </div>
  );
}
