import { expect, test } from 'vitest';
import { SHARE_COPY_FEEDBACK_MS, sharePage } from './share-page.ts';

const page = {
  title: '图片压缩与格式转换',
  url: 'https://tools.song-zh.com/image/',
};

test('复制反馈停留 2000 毫秒', () => {
  expect(SHARE_COPY_FEEDBACK_MS).toBe(2000);
});

test('原生分享成功时返回 shared', async () => {
  const result = await sharePage(page, { share: async () => {} });
  expect(result).toBe('shared');
});

test('原生分享成功时不写剪贴板', async () => {
  let wrote = false;
  await sharePage(page, {
    share: async () => {},
    writeText: async () => {
      wrote = true;
    },
  });
  expect(wrote).toBe(false);
});

test('用户取消分享时返回 cancelled', async () => {
  const result = await sharePage(page, {
    share: async () => {
      throw abortError();
    },
  });
  expect(result).toBe('cancelled');
});

test('用户取消分享时不写剪贴板', async () => {
  let wrote = false;
  await sharePage(page, {
    share: async () => {
      throw abortError();
    },
    writeText: async () => {
      wrote = true;
    },
  });
  expect(wrote).toBe(false);
});

test('原生分享的其他失败返回 unavailable', async () => {
  const result = await sharePage(page, {
    share: async () => {
      throw new Error('not allowed');
    },
  });
  expect(result).toBe('unavailable');
});

test('没有原生分享时把页面 URL 写入剪贴板', async () => {
  let written = '';
  await sharePage(page, {
    writeText: async (value) => {
      written = value;
    },
  });
  expect(written).toBe(page.url);
});

test('没有原生分享且复制成功时返回 copied', async () => {
  const result = await sharePage(page, { writeText: async () => {} });
  expect(result).toBe('copied');
});

test('剪贴板写入失败时返回 unavailable', async () => {
  const result = await sharePage(page, {
    writeText: async () => {
      throw new Error('denied');
    },
  });
  expect(result).toBe('unavailable');
});

test('分享和剪贴板都没有时返回 unavailable', async () => {
  const result = await sharePage(page, {});
  expect(result).toBe('unavailable');
});

function abortError(): Error {
  const error = new Error('The operation was aborted.');
  error.name = 'AbortError';
  return error;
}
