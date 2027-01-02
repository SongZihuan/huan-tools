import { base64Feature } from './base64.ts';
import { cleanSpacesFeature } from './clean-spaces.ts';
import { faviconFeature } from './favicon.ts';
import { imageCompressFeature } from './image-compress.ts';
import { imageConvertFeature } from './image-convert.ts';
import { jsonFeature } from './json.ts';
import { logoQrcodeFeature } from './logo-qrcode.ts';
import { pdfMergeFeature } from './pdf-merge.ts';
import { pdfSplitFeature } from './pdf-split.ts';
import { textQrcodeFeature } from './text-qrcode.ts';
import { timestampFeature } from './timestamp.ts';
import { urlFeature } from './url.ts';
import { urlQrcodeFeature } from './url-qrcode.ts';
import { widthConvertFeature } from './width-convert.ts';
import { wifiQrcodeFeature } from './wifi-qrcode.ts';
import { wordCountFeature } from './word-count.ts';

/** 全站唯一功能表。首页卡片、标签、路由、站内互链、sitemap 与 llms.txt 均从此表派生。 */
export const toolFeaturePages = [
  imageCompressFeature,
  imageConvertFeature,
  faviconFeature,
  jsonFeature,
  timestampFeature,
  base64Feature,
  urlFeature,
  urlQrcodeFeature,
  wifiQrcodeFeature,
  textQrcodeFeature,
  logoQrcodeFeature,
  wordCountFeature,
  cleanSpacesFeature,
  widthConvertFeature,
  pdfMergeFeature,
  pdfSplitFeature,
] as const;

export type ToolFeaturePage = (typeof toolFeaturePages)[number];

export type ToolFeatureSlug = ToolFeaturePage['slug'];
