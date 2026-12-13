import { LegalDocument, privacyDocument } from '#/features/legal/index.ts';
import { pageMeta, publicPage } from '#/lib/site-meta.ts';

export function meta() {
  return pageMeta(publicPage('/privacy/'));
}

export default function Privacy() {
  return <LegalDocument model={privacyDocument()} />;
}
