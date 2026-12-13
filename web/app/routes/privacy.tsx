import {
  LegalDocument,
  legalSite,
  privacyArticle,
} from '#/features/legal/index.ts';
import { pageMeta, publicPage } from '#/lib/site-meta.ts';
import config from '#config' with { type: 'json' };

export function meta() {
  return pageMeta(publicPage('/privacy/'));
}

export default function Privacy() {
  return (
    <LegalDocument
      title={config.site.pages.privacy}
      article={privacyArticle(legalSite)}
    />
  );
}
