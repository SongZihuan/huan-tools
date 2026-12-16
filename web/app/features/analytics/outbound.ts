/**
 * 依赖输入：文档上的链接点击。
 * 目标输出：站外目标及可选的已知链接位置。
 * 任务边界：只读取主机名和位置标记。不读取、不回传链接路径、查询或锚点。
 */
import type { OutboundPlacement, OutboundTarget } from './events.ts';

const OUTBOUND_HOSTS: Record<string, OutboundTarget> = {
  'applaunch.song-zh.com': 'applaunch',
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

function outboundPlacement(
  value: string | null,
): OutboundPlacement | undefined {
  if (
    value === 'author_card' ||
    value === 'discover' ||
    value === 'footer' ||
    value === 'header'
  ) {
    return value;
  }
  return undefined;
}

/** 监听文档点击。返回的函数用于卸载。 */
export function bindOutboundClicks(
  onClick: (target: OutboundTarget, placement?: OutboundPlacement) => void,
  root: ClickRoot = document,
): () => void {
  const handle = (event: Event) => {
    const node = event.target as ClickNode | null;
    const anchor = node?.closest?.('a');
    if (!anchor) return;
    const href = anchor.getAttribute?.('href');
    if (!href) return;
    const target = outboundTarget(href);
    if (!target) return;
    const placement = outboundPlacement(
      anchor.getAttribute?.('data-outbound-placement') ??
        node
          ?.closest?.('[data-outbound-placement]')
          ?.getAttribute?.('data-outbound-placement') ??
        null,
    );
    onClick(target, placement);
  };
  root.addEventListener('click', handle);
  return () => root.removeEventListener('click', handle);
}
