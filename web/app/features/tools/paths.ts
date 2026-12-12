/** 公开路径清单。构建脚本只读这份清单，避免在 Node 里加载工具组件。 */
export const toolSlugs = ['image', 'devformat'] as const;

export type ToolSlug = (typeof toolSlugs)[number];

export function toolPublicPath(slug: string): string {
  return `/${slug}/`;
}

export function toolPublicPaths(): readonly string[] {
  return toolSlugs.map(toolPublicPath);
}
