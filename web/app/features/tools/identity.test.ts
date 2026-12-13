import { expect, test } from 'vitest';
import { devformatText } from '#/features/devformat/index.ts';
import { imageText } from '#/features/image/index.ts';
import { toolIdentityByPathname } from './identity.ts';

test('图片路径对应图片工具标题', () => {
  expect(toolIdentityByPathname('/image')?.title).toBe(imageText.title);
});

test('带尾斜杠的开发者格式路径对应其标题', () => {
  expect(toolIdentityByPathname('/devformat/')?.title).toBe(
    devformatText.title,
  );
});

test('隐私政策路径不是工具', () => {
  expect(toolIdentityByPathname('/privacy/')).toBeUndefined();
});
