import {
  LegalDocument,
  legalSite,
  termsArticle,
} from '#/features/legal/index.ts';
import { pageMeta, publicPage } from '#/lib/site-meta.ts';
import config from '#config' with { type: 'json' };

export function meta() {
  return pageMeta(publicPage('/terms/'));
}

export default function Terms() {
  return (
    <LegalDocument
      title={config.site.pages.terms}
      article={termsArticle(legalSite)}
    />
  );
}
