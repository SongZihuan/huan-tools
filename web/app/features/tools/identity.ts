import { devformatText } from '#/features/devformat/index.ts';
import { imageText } from '#/features/image/index.ts';
import { type ToolSlug, toolPublicPath } from './paths.ts';

const titles = {
  image: imageText.title,
  devformat: devformatText.title,
} as const satisfies Record<ToolSlug, string>;

export type ToolIdentity = {
  readonly id: ToolSlug;
  readonly title: string;
};

/** 按路径找出工具的 ID 和标题。 */
export function toolIdentityByPathname(
  pathname: string,
): ToolIdentity | undefined {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const id = (Object.keys(titles) as ToolSlug[]).find(
    (slug) => toolPublicPath(slug) === normalized,
  );
  if (!id) return undefined;
  return { id, title: titles[id] };
}
