import { base64Landing } from './base64.ts';
import { faviconLanding } from './favicon.ts';
import { jsonLanding } from './json.ts';
import { timestampLanding } from './timestamp.ts';
import { urlLanding } from './url.ts';

export const landingPages = {
  json: jsonLanding,
  timestamp: timestampLanding,
  base64: base64Landing,
  url: urlLanding,
  favicon: faviconLanding,
} as const;

export type LandingSlug = keyof typeof landingPages;
