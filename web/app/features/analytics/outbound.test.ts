import { expect, test } from 'vitest';
import { bindOutboundClicks, outboundTarget } from './outbound.ts';

test('song-zh.com 记为 song_zh', () => {
  expect(outboundTarget('https://song-zh.com/')).toBe('song_zh');
});

test('www.github.com 记为 github', () => {
  expect(outboundTarget('https://www.github.com/SongZihuan')).toBe('github');
});

test('x.com 记为 x', () => {
  expect(outboundTarget('https://x.com/songzihuan0630')).toBe('x');
});

test('站内链接不记站外点击', () => {
  expect(outboundTarget('/privacy/')).toBeNull();
});

test('点击页脚链接时只回传目标名', () => {
  const seen: string[] = [];
  const root = fakeRoot();
  bindOutboundClicks((target) => seen.push(target), root);
  root.click(anchor('https://song-zh.com/about'));
  expect(seen[0]).toBe('song_zh');
});

function anchor(href: string) {
  return {
    closest: () => ({
      getAttribute: () => href,
    }),
  };
}

function fakeRoot() {
  let listener: ((event: Event) => void) | null = null;
  return {
    addEventListener(_type: 'click', next: (event: Event) => void) {
      listener = next;
    },
    removeEventListener() {
      listener = null;
    },
    click(target: unknown) {
      listener?.({ target } as Event);
    },
  };
}
