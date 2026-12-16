import { expect, test } from 'vitest';
import { bindOutboundClicks, outboundTarget } from './outbound.ts';

test('song-zh.com 记为 song_zh', () => {
  expect(outboundTarget('https://song-zh.com/')).toBe('song_zh');
});

test('applaunch.song-zh.com 记为 applaunch', () => {
  expect(
    outboundTarget('https://applaunch.song-zh.com/?utm_source=huan-tools'),
  ).toBe('applaunch');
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

test('点击带位置的外链时回传 target 与 placement', () => {
  const seen: { target: string; placement?: string }[] = [];
  const root = fakeRoot();
  bindOutboundClicks((target, placement) => {
    seen.push({ target, placement });
  }, root);
  root.click(anchor('https://applaunch.song-zh.com/', 'footer'));
  expect(seen[0]).toEqual({ target: 'applaunch', placement: 'footer' });
});

test('点击未标记位置的外链时省略 placement', () => {
  const seen: { target: string; placement?: string }[] = [];
  const root = fakeRoot();
  bindOutboundClicks((target, placement) => {
    seen.push({ target, placement });
  }, root);
  root.click(anchor('https://song-zh.com/'));
  expect(seen[0]).toEqual({ target: 'song_zh', placement: undefined });
});

function anchor(href: string, placement?: string) {
  const attributes: Record<string, string> = { href };
  if (placement) attributes['data-outbound-placement'] = placement;
  return {
    closest: (selector: string) =>
      selector === 'a' || selector === '[data-outbound-placement]'
        ? {
            getAttribute: (name: string) => attributes[name] ?? null,
          }
        : null,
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
