import { NOT_FOUND_DESCRIPTION, notFoundMeta } from '#/lib/site-meta.ts';

export function meta() {
  return notFoundMeta();
}

export default function NotFound() {
  return (
    <article className="flex flex-col gap-3 pt-12 sm:pt-16">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        页面不存在
      </h1>
      <p className="text-muted-foreground text-base">{NOT_FOUND_DESCRIPTION}</p>
    </article>
  );
}
