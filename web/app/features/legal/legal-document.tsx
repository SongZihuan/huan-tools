import type { LegalArticle } from './article.ts';

export function LegalDocument({
  title,
  article,
}: {
  title: string;
  article: LegalArticle;
}) {
  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-6 py-16">
      <h1 className="font-heading text-3xl font-semibold">{title}</h1>
      <p className="text-sm text-muted-foreground">{article.updated}</p>
      {article.sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-3">
          <h2 className="font-heading text-xl font-semibold">
            {section.heading}
          </h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-pretty">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}
