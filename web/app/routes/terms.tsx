import { LegalDocument, termsDocument } from '#/features/legal/index.ts';
import { pageMeta, publicPage } from '#/lib/site-meta.ts';

export function meta() {
  return pageMeta(publicPage('/terms/'));
}

export default function Terms() {
  return <LegalDocument model={termsDocument()} />;
}
