/**
 * 依赖输入：带标签和地址的链接列表，以及要匹配的主机名。
 * 目标输出：主机名一致的那一条链接。
 * 任务边界：只比较主机名，忽略 www。不发网络请求。
 */

export function linkForHost(
  links: readonly { readonly label: string; readonly href: string }[],
  host: string,
): { label: string; href: string } | undefined {
  const wanted = bareHost(host);
  return links.find((link) => hostOf(link.href) === wanted);
}

function hostOf(href: string): string | null {
  try {
    return bareHost(new URL(href).hostname);
  } catch {
    return null;
  }
}

function bareHost(host: string): string {
  return host.toLocaleLowerCase().replace(/^www\./, '');
}
