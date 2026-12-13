import type { LegalDocumentModel } from './sections.ts';

export function LegalDocument({ model }: { model: LegalDocumentModel }) {
  return (
    <article className="flex flex-col gap-10 pt-12 sm:pt-16">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        {model.title}
      </h1>
      <div className="flex flex-col gap-8">
        {model.sections.map((section) => (
          <section key={section.heading} className="flex flex-col gap-3">
            <h2 className="font-heading text-xl font-semibold tracking-tight">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph) => (
              <LegalParagraph
                key={paragraph}
                text={paragraph}
                email={model.email}
              />
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}

function LegalParagraph({ text, email }: { text: string; email: string }) {
  const at = text.indexOf(email);
  if (at < 0) {
    return <p className="text-base leading-7">{text}</p>;
  }
  return (
    <p className="text-base leading-7">
      {text.slice(0, at)}
      <a href={`mailto:${email}`} className="underline underline-offset-4">
        {email}
      </a>
      {text.slice(at + email.length)}
    </p>
  );
}
