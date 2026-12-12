/**
 * 依赖输入：文档上的链接点击。
 * 目标输出：站外引流目标 song_zh、github 或 x。
 * 任务边界：只看主机名。不读取、不回传链接路径、查询或锚点。
 */
import type { OutboundTarget } from './events.ts';

const OUTBOUND_HOSTS: Record<string, OutboundTarget> = {
  'github.com': 'github',
  'song-zh.com': 'song_zh',
  'twitter.com': 'x',
  'x.com': 'x',
};

type ClickNode = {
  closest?: (selector: string) => ClickNode | null;
  getAttribute?: (name: string) => string | null;
};

type ClickRoot = {
  addEventListener: (type: 'click', listener: (event: Event) => void) => void;
  removeEventListener: (
    type: 'click',
    listener: (event: Event) => void,
  ) => void;
};

export function outboundTarget(href: string): OutboundTarget | null {
  let url: URL;
  try {
    url = new URL(href, 'https://tools.song-zh.com');
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  return OUTBOUND_HOSTS[host] ?? null;
}

function anchorHref(target: EventTarget | null): string | null {
  const node = target as ClickNode | null;
  const anchor = node?.closest?.('a');
  return anchor?.getAttribute?.('href') ?? null;
}

/** 监听文档点击。返回的函数用于卸载。 */
export function bindOutboundClicks(
  onClick: (target: OutboundTarget) => void,
  root: ClickRoot = document,
): () => void {
  const handle = (event: Event) => {
    const href = anchorHref(event.target);
    if (!href) return;
    const target = outboundTarget(href);
    if (target) onClick(target);
  };
  root.addEventListener('click', handle);
  return () => root.removeEventListener('click', handle);
}
