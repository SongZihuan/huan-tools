export const devformatTabs = ['json', 'timestamp', 'base64', 'url'] as const;

export type DevformatTab = (typeof devformatTabs)[number];

export function isDevformatTab(value: string): value is DevformatTab {
  return (devformatTabs as readonly string[]).includes(value);
}
