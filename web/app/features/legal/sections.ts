import config from '../../../config.json' with { type: 'json' };
import { legalText } from './text.ts';

export type LegalSection = {
  readonly heading: string;
  readonly paragraphs: readonly string[];
};

export type LegalDocumentModel = {
  readonly title: string;
  readonly email: string;
  readonly sections: readonly LegalSection[];
};

function section(
  index: number,
  heading: string,
  paragraphs: readonly string[],
): LegalSection {
  return { heading: `${index}. ${heading}`, paragraphs };
}

export function privacyDocument(): LegalDocumentModel {
  const site = config.site;
  const copy = legalText.privacy;
  const date = site.legal.effectiveDate;
  const email = site.supportEmail;
  return {
    title: legalText.privacyTitle,
    email,
    sections: [
      section(1, copy.effectiveHeading, [copy.effective(date)]),
      section(2, copy.whoHeading, [
        copy.who(site.name, site.legal.operator, site.url),
      ]),
      section(3, copy.localHeading, [copy.local]),
      section(4, copy.accessHeading, [copy.access]),
      section(5, copy.statsHeading, copy.stats),
      section(6, copy.retentionHeading, [copy.retention]),
      section(7, copy.rightsHeading, [copy.rights(email)]),
      section(8, copy.changesHeading, [copy.changes(email)]),
    ],
  };
}

export function termsDocument(): LegalDocumentModel {
  const site = config.site;
  const copy = legalText.terms;
  const date = site.legal.effectiveDate;
  const email = site.supportEmail;
  return {
    title: legalText.termsTitle,
    email,
    sections: [
      section(1, copy.effectiveHeading, [copy.effective(date)]),
      section(2, copy.serviceHeading, [copy.service(site.name)]),
      section(3, copy.dutyHeading, [copy.duty]),
      section(4, copy.disclaimerHeading, [copy.disclaimer]),
      section(5, copy.lawHeading, [copy.law]),
      section(6, copy.changesHeading, [copy.changes(email)]),
    ],
  };
}
