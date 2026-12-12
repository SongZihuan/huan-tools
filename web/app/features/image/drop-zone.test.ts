import { expect, test } from 'vitest';
import { takeFiles } from './drop-zone.tsx';

test('清空输入框后多选的两张图片仍然都传出', () => {
  const selected = [
    new File(['a'], 'a.png', { type: 'image/png' }),
    new File(['b'], 'b.png', { type: 'image/png' }),
  ];
  let live = selected.slice();
  const files = {
    get length() {
      return live.length;
    },
    item(index: number) {
      return live[index] ?? null;
    },
    [Symbol.iterator]() {
      return live[Symbol.iterator]();
    },
  };
  const input = {
    files,
    set value(next: string) {
      if (next === '') live = [];
    },
    get value() {
      return '';
    },
  };
  let received: readonly File[] = [];
  takeFiles({ currentTarget: input as HTMLInputElement }, (next) => {
    received = next;
  });
  expect(received.map((file) => file.name)).toEqual(['a.png', 'b.png']);
});
