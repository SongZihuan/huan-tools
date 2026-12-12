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

/** 有序列表。首页卡片、工具页相关链接、路由和站点地图都按这份顺序。 */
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

export function relatedTools(
  current: ToolDefinition,
): readonly ToolDefinition[] {
  return tools.filter((tool) => tool.id !== current.id);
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
