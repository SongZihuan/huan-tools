import { ArrowRight, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '#/components/ui/badge.tsx';
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx';

export function ToolLinkCard({
  href,
  title,
  description,
  icon: Icon,
  links = [],
}: {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  links?: readonly { readonly href: string; readonly label: string }[];
}) {
  return (
    <Card className="hover:bg-muted/40 relative h-full [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(7)]">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <span className="bg-primary/10 text-primary flex size-10 items-center justify-center rounded-2xl">
            <Icon className="size-5" />
          </span>
          <ArrowRight className="text-muted-foreground size-4" />
        </div>
        <CardTitle className="text-lg">
          <Link
            to={href}
            className="outline-none after:absolute after:inset-0 after:rounded-[min(var(--radius-4xl),24px)] focus-visible:after:ring-3 focus-visible:after:ring-ring focus-visible:after:ring-inset"
          >
            {title}
          </Link>
        </CardTitle>
        <CardDescription className="text-base">{description}</CardDescription>
      </CardHeader>
      {links.length > 0 ? (
        <CardFooter className="relative z-10 mt-auto flex flex-wrap gap-2">
          {links.map((item) => (
            <Badge
              key={item.href}
              variant="secondary"
              className="h-7 px-2.5 text-xs"
              render={<Link to={item.href} />}
            >
              {item.label}
            </Badge>
          ))}
        </CardFooter>
      ) : null}
    </Card>
  );
}
