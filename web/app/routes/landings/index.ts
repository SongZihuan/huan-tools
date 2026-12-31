import { base64Landing } from './base64.ts';
import { faviconLanding } from './favicon.ts';
import { jsonLanding } from './json.ts';
import { logoQrcodeLanding } from './logo-qrcode.ts';
import { pdfMergeLanding } from './pdf-merge.ts';
import { textQrcodeLanding } from './text-qrcode.ts';
import { timestampLanding } from './timestamp.ts';
import { urlLanding } from './url.ts';
import { wifiQrcodeLanding } from './wifi-qrcode.ts';

export const landingPages = {
  json: jsonLanding,
  timestamp: timestampLanding,
  base64: base64Landing,
  url: urlLanding,
  favicon: faviconLanding,
  'wifi-qrcode': wifiQrcodeLanding,
  'text-qrcode': textQrcodeLanding,
  'logo-qrcode': logoQrcodeLanding,
  'pdf-merge': pdfMergeLanding,
} as const;

export type LandingSlug = keyof typeof landingPages;
