export const devformatTabs = ['json', 'timestamp', 'base64', 'url'] as const;

export type DevformatTab = (typeof devformatTabs)[number];

export function isDevformatTab(value: string): value is DevformatTab {
  return (devformatTabs as readonly string[]).includes(value);
}

export function tabQuery(tab: DevformatTab): string {
  return `?tab=${tab}`;
}

/** 哈希里若是合法标签，改写成只含 tab 的查询。其他哈希不处理。 */
export function hashTabSearch(hash: string): string | null {
  const tab = tabFromLocation('', hash);
  if (!tab) return null;
  return tabQuery(tab);
}

/** 查询参数优先。哈希支持 `#timestamp` 和 `#tab=timestamp`。 */
export function tabFromLocation(
  search: string,
  hash: string,
): DevformatTab | null {
  return tabFromSearch(search) ?? tabFromHash(hash);
}

function tabFromSearch(search: string): DevformatTab | null {
  return asTab(new URLSearchParams(search).get('tab'));
}

function tabFromHash(hash: string): DevformatTab | null {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  return asTab(raw) ?? asTab(new URLSearchParams(raw).get('tab'));
}

function asTab(value: string | null): DevformatTab | null {
  if (value != null && isDevformatTab(value)) return value;
  return null;
}
