import { toolsText } from './text.ts';

/** 公开路径清单。构建脚本只读这份清单，避免在 Node 里加载工具组件。 */
export const toolSlugs = [
  'image',
  'devformat',
  'qrcode',
  'text',
  'pdf',
] as const;

export type ToolSlug = (typeof toolSlugs)[number];

export const devformatTabPaths = {
  json: '/json/',
  timestamp: '/timestamp/',
  base64: '/base64/',
  url: '/url/',
} as const;

export type DevformatTabPath = keyof typeof devformatTabPaths;

export const imagePanelPaths = {
  encode: '/image/',
  favicon: '/favicon/',
} as const;

export type ImagePanelPath = keyof typeof imagePanelPaths;

export const qrcodeKindPaths = {
  url: '/url-qrcode/',
  wifi: '/wifi-qrcode/',
  text: '/text-qrcode/',
  logo: '/logo-qrcode/',
} as const;

export type QrcodeKindPath = keyof typeof qrcodeKindPaths;

export const textFocusPaths = {
  count: '/word-count/',
  spaces: '/clean-spaces/',
  width: '/width-convert/',
} as const;

export type TextFocusPath = keyof typeof textFocusPaths;

export const pdfModePaths = {
  merge: '/pdf-merge/',
  split: '/pdf-split/',
} as const;

export type PdfModePath = keyof typeof pdfModePaths;

export const toolLandingPages = [
  {
    slug: 'json',
    path: devformatTabPaths.json,
    toolId: 'devformat',
    tab: 'json',
    ...toolsText.landings.json,
  },
  {
    slug: 'timestamp',
    path: devformatTabPaths.timestamp,
    toolId: 'devformat',
    tab: 'timestamp',
    ...toolsText.landings.timestamp,
  },
  {
    slug: 'base64',
    path: devformatTabPaths.base64,
    toolId: 'devformat',
    tab: 'base64',
    ...toolsText.landings.base64,
  },
  {
    slug: 'url',
    path: devformatTabPaths.url,
    toolId: 'devformat',
    tab: 'url',
    ...toolsText.landings.url,
  },
  {
    slug: 'favicon',
    path: imagePanelPaths.favicon,
    toolId: 'image',
    tab: 'favicon',
    ...toolsText.landings.favicon,
  },
  {
    slug: 'url-qrcode',
    path: qrcodeKindPaths.url,
    toolId: 'qrcode',
    tab: 'url',
    ...toolsText.landings['url-qrcode'],
  },
  {
    slug: 'wifi-qrcode',
    path: qrcodeKindPaths.wifi,
    toolId: 'qrcode',
    tab: 'wifi',
    ...toolsText.landings['wifi-qrcode'],
  },
  {
    slug: 'text-qrcode',
    path: qrcodeKindPaths.text,
    toolId: 'qrcode',
    tab: 'text',
    ...toolsText.landings['text-qrcode'],
  },
  {
    slug: 'logo-qrcode',
    path: qrcodeKindPaths.logo,
    toolId: 'qrcode',
    tab: 'url',
    ...toolsText.landings['logo-qrcode'],
  },
  {
    slug: 'pdf-merge',
    path: pdfModePaths.merge,
    toolId: 'pdf',
    tab: 'merge',
    ...toolsText.landings['pdf-merge'],
  },
  {
    slug: 'word-count',
    path: textFocusPaths.count,
    toolId: 'text',
    tab: 'count',
    ...toolsText.landings['word-count'],
  },
  {
    slug: 'clean-spaces',
    path: textFocusPaths.spaces,
    toolId: 'text',
    tab: 'spaces',
    ...toolsText.landings['clean-spaces'],
  },
  {
    slug: 'width-convert',
    path: textFocusPaths.width,
    toolId: 'text',
    tab: 'width',
    ...toolsText.landings['width-convert'],
  },
  {
    slug: 'pdf-split',
    path: pdfModePaths.split,
    toolId: 'pdf',
    tab: 'split',
    ...toolsText.landings['pdf-split'],
  },
] as const;

type ToolLanding = (typeof toolLandingPages)[number];

export function toolLanding<S extends ToolLanding['slug']>(
  slug: S,
): Extract<ToolLanding, { readonly slug: S }> {
  return toolLandingPages.find((page) => page.slug === slug) as Extract<
    ToolLanding,
    { readonly slug: S }
  >;
}

export function toolLandingsFor(toolId: ToolSlug) {
  return toolLandingPages.filter((page) => page.toolId === toolId);
}

export function toolPublicPath<T extends string>(slug: T): `/${T}/` {
  return `/${slug}/`;
}

/** 已撤掉的工具级 path，301 到该工具的默认功能 path。 */
export const retiredToolRedirects = [
  { from: '/qrcode/', to: qrcodeKindPaths.url },
  { from: '/text/', to: textFocusPaths.count },
  { from: '/pdf/', to: pdfModePaths.merge },
] as const;

export function toolDefaultPath(toolId: ToolSlug): string {
  const retired = retiredToolRedirects.find(
    (item) => item.from === toolPublicPath(toolId),
  );
  return retired?.to ?? toolPublicPath(toolId);
}

export function toolPublicPaths(): readonly string[] {
  const retired = new Set<string>(
    retiredToolRedirects.map((item) => item.from),
  );
  return [
    ...toolSlugs.map(toolPublicPath).filter((path) => !retired.has(path)),
    ...toolLandingPages.map((page) => page.path),
  ];
}

export function toolLandingPage(pathname: string) {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return toolLandingPages.find((page) => page.path === normalized);
}

export function devformatPathForTab(tab: DevformatTabPath): string {
  return devformatTabPaths[tab];
}

export function devformatTabForPath(pathname: string): DevformatTabPath {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return (
    (Object.entries(devformatTabPaths).find(
      ([, path]) => path === normalized,
    )?.[0] as DevformatTabPath | undefined) ?? 'json'
  );
}

export function imagePathForPanel(panel: ImagePanelPath): string {
  return imagePanelPaths[panel];
}

export function imagePanelForPath(pathname: string): ImagePanelPath {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return normalized === imagePanelPaths.favicon ? 'favicon' : 'encode';
}

export function qrcodePathForKind(kind: 'url' | 'text' | 'wifi'): string {
  return qrcodeKindPaths[kind];
}

export function qrcodeKindForPath(pathname: string): 'url' | 'text' | 'wifi' {
  const landing = toolLandingPage(pathname);
  if (landing?.toolId === 'qrcode' && landing.tab !== 'url') {
    return landing.tab;
  }
  return 'url';
}

export function textPathForFocus(focus: TextFocusPath): string {
  return textFocusPaths[focus];
}

export function textFocusForPath(pathname: string): TextFocusPath {
  const landing = toolLandingPage(pathname);
  if (landing?.toolId === 'text') {
    return landing.tab;
  }
  return 'count';
}

export function pdfPathForMode(mode: PdfModePath): string {
  return pdfModePaths[mode];
}

export function pdfModeForPath(pathname: string): PdfModePath {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return normalized === pdfModePaths.split ? 'split' : 'merge';
}
