import { pageMeta, pageTitle } from '#/lib/site-meta.ts';

const page = {
  path: '/404/',
  title: pageTitle('页面不存在'),
  description: '这个地址没有对应的页面。',
};

export function meta() {
  return pageMeta(page, { noindex: true });
}

export default function NotFound() {
  return (
    <article className="flex flex-col gap-3 pt-12 sm:pt-16">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        页面不存在
      </h1>
      <p className="text-muted-foreground text-base">{page.description}</p>
    </article>
  );
}
