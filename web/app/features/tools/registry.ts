import type { LucideIcon } from 'lucide-react';
import { Braces, FileText, Image, QrCode, Type } from 'lucide-react';
import type { ComponentType } from 'react';
import { DevformatTool, devformatText } from '#/features/devformat/index.ts';
import { ImageTool, imageText } from '#/features/image/index.ts';
import { PdfWorkbench, pdfText } from '#/features/pdf/index.ts';
import { QrcodeTool, qrcodeText } from '#/features/qrcode/index.ts';
import { TextTool, textToolText } from '#/features/text/index.ts';
import { type ToolSlug, toolDefaultPath, toolLandingPages } from './paths.ts';

export type ToolLink = {
  readonly path: string;
  readonly title: string;
};

export type ToolDefinition = {
  readonly id: ToolSlug;
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly keywords: readonly string[];
  readonly icon: LucideIcon;
  readonly Component: ComponentType;
};

/** 有序列表。首页卡片、工具页收尾的下一个工具、路由和站点地图都按这份顺序。 */
export const tools: readonly ToolDefinition[] = [
  {
    id: 'image',
    slug: 'image',
    title: imageText.title,
    description: imageText.description,
    keywords: imageText.keywords,
    icon: Image,
    Component: ImageTool,
  },
  {
    id: 'devformat',
    slug: 'devformat',
    title: devformatText.title,
    description: devformatText.description,
    keywords: devformatText.keywords,
    icon: Braces,
    Component: DevformatTool,
  },
  {
    id: 'qrcode',
    slug: 'qrcode',
    title: qrcodeText.title,
    description: qrcodeText.description,
    keywords: qrcodeText.keywords,
    icon: QrCode,
    Component: QrcodeTool,
  },
  {
    id: 'text',
    slug: 'text',
    title: textToolText.title,
    description: textToolText.description,
    keywords: textToolText.keywords,
    icon: Type,
    Component: TextTool,
  },
  {
    id: 'pdf',
    slug: 'pdf',
    title: pdfText.title,
    description: pdfText.description,
    keywords: pdfText.keywords,
    icon: FileText,
    Component: PdfWorkbench,
  },
];

export function toolPath(tool: ToolDefinition): string {
  return toolDefaultPath(tool.id);
}

export function toolByPathname(pathname: string): ToolDefinition | undefined {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return tools.find((tool) => toolPath(tool) === normalized);
}

/** 注册表中当前项的下一项。到末尾后回到第一项。只有一项或找不到时没有下一项。 */
export function nextAfter<T extends { readonly id: string }>(
  list: readonly T[],
  currentId: string,
): T | undefined {
  const index = list.findIndex((item) => item.id === currentId);
  if (index < 0 || list.length < 2) return undefined;
  return list[(index + 1) % list.length];
}

export function nextTool(current: ToolDefinition): ToolDefinition | undefined {
  return nextAfter(tools, current.id);
}

/** 全部可互链的工具与独立落地页，排除给定路径（如当前页与主推荐按钮）。 */
export function otherToolLinks(
  excludePaths: readonly string[],
): readonly ToolLink[] {
  const excluded = new Set(
    excludePaths.map((path) => (path.endsWith('/') ? path : `${path}/`)),
  );
  const landingPaths = new Set<string>(
    toolLandingPages.map((page) => page.path),
  );
  const all: ToolLink[] = [
    ...tools
      .filter((tool) => !landingPaths.has(toolPath(tool)))
      .map((tool) => ({ path: toolPath(tool), title: tool.title })),
    ...toolLandingPages.map((page) => ({ path: page.path, title: page.title })),
  ];
  return all.filter((item) => !excluded.has(item.path));
}

/** 按名称、简介或关键词筛选。空白查询返回全部工具。 */
export function toolsMatching(query: string): readonly ToolDefinition[] {
  const needle = query.trim().toLocaleLowerCase();
  if (needle.length === 0) return tools;
  return tools.filter((tool) => haystack(tool).includes(needle));
}

function haystack(tool: ToolDefinition): string {
  return [tool.title, tool.description, ...tool.keywords]
    .join('\n')
    .toLocaleLowerCase();
}
