export function trackUrl(blob: Blob, live: Set<string>): string {
  const url = URL.createObjectURL(blob);
  live.add(url);
  return url;
}

export function revokeUrl(url: string | undefined, live: Set<string>): void {
  if (!url || !live.has(url)) return;
  URL.revokeObjectURL(url);
  live.delete(url);
}

export function revokeAll(live: Set<string>): void {
  for (const url of live) URL.revokeObjectURL(url);
  live.clear();
}
