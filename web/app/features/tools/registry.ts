import type { LucideIcon } from 'lucide-react';
import { Braces, Image } from 'lucide-react';
import type { ComponentType } from 'react';
import { DevformatTool, devformatText } from '#/features/devformat/index.ts';
import { ImageTool, imageText } from '#/features/image/index.ts';
import type { ToolSlug } from './paths.ts';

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
];

export function toolPath(tool: ToolDefinition): string {
  return `/${tool.slug}/`;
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
