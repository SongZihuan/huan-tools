import { legalText } from '#/features/legal/index.ts';
import { legalPage, pageMeta } from '#/lib/site-meta.ts';

const page = legalPage('/terms/', legalText.terms.join(''));

export function meta() {
  return pageMeta(page);
}

export default function Terms() {
  return (
    <article className="flex flex-col gap-6 pt-12 sm:pt-16">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        {legalText.termsTitle}
      </h1>
      {legalText.terms.map((paragraph) => (
        <p key={paragraph} className="text-base leading-7">
          {paragraph}
        </p>
      ))}
    </article>
  );
}
