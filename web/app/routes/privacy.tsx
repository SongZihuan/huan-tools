import { legalText } from '#/features/legal/index.ts';
import { pageMeta, publicPage } from '#/lib/site-meta.ts';

export function meta() {
  return pageMeta(publicPage('/privacy/'));
}

export default function Privacy() {
  return (
    <article className="flex flex-col gap-6 pt-12 sm:pt-16">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        {legalText.privacyTitle}
      </h1>
      {legalText.privacy.map((paragraph) => (
        <p key={paragraph} className="text-base leading-7">
          {paragraph}
        </p>
      ))}
    </article>
  );
}
