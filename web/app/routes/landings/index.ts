import { base64Landing } from './base64.ts';
import { cleanSpacesLanding } from './clean-spaces.ts';
import { faviconLanding } from './favicon.ts';
import { jsonLanding } from './json.ts';
import { logoQrcodeLanding } from './logo-qrcode.ts';
import { pdfMergeLanding } from './pdf-merge.ts';
import { pdfSplitLanding } from './pdf-split.ts';
import { textQrcodeLanding } from './text-qrcode.ts';
import { timestampLanding } from './timestamp.ts';
import { urlLanding } from './url.ts';
import { urlQrcodeLanding } from './url-qrcode.ts';
import { widthConvertLanding } from './width-convert.ts';
import { wifiQrcodeLanding } from './wifi-qrcode.ts';
import { wordCountLanding } from './word-count.ts';

export const landingPages = {
  json: jsonLanding,
  timestamp: timestampLanding,
  base64: base64Landing,
  url: urlLanding,
  favicon: faviconLanding,
  'url-qrcode': urlQrcodeLanding,
  'wifi-qrcode': wifiQrcodeLanding,
  'text-qrcode': textQrcodeLanding,
  'logo-qrcode': logoQrcodeLanding,
  'pdf-merge': pdfMergeLanding,
  'word-count': wordCountLanding,
  'clean-spaces': cleanSpacesLanding,
  'width-convert': widthConvertLanding,
  'pdf-split': pdfSplitLanding,
} as const;

export type LandingSlug = keyof typeof landingPages;
