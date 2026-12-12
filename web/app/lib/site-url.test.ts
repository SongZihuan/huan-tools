import { describe, expect, test } from 'vitest';
import config from '../../config.json' with { type: 'json' };
import { parseSiteNoindex, parseSiteUrl } from './site-url.ts';

const fallback = config.site.url;

describe('parseSiteUrl', () => {
  test('未传入 SITE_URL 时返回 config.json 的 site.url', () => {
    expect(parseSiteUrl(undefined, fallback)).toBe('https://tools.song-zh.com');
  });

  test('空白 SITE_URL 时返回 config.json 的 site.url', () => {
    expect(parseSiteUrl('   ', fallback)).toBe('https://tools.song-zh.com');
  });

  test('合法 SITE_URL 去掉末尾斜杠后原样返回', () => {
    expect(parseSiteUrl('https://preview.example.com/', fallback)).toBe(
      'https://preview.example.com',
    );
  });

  test('带端口的 https origin 原样返回', () => {
    expect(parseSiteUrl('https://preview.example.com:8443', fallback)).toBe(
      'https://preview.example.com:8443',
    );
  });

  test('ftp 协议抛出错误', () => {
    expect(() => parseSiteUrl('ftp://example.com', fallback)).toThrow(
      /只能用 http/,
    );
  });

  test('带路径的地址抛出错误', () => {
    expect(() => parseSiteUrl('https://example.com/tools', fallback)).toThrow(
      /不能带路径/,
    );
  });

  test('带用户名的地址抛出错误', () => {
    expect(() => parseSiteUrl('https://user@example.com', fallback)).toThrow(
      /不能带路径/,
    );
  });

  test('主机名含大写时抛出错误', () => {
    expect(() => parseSiteUrl('https://Example.com', fallback)).toThrow(
      /应为 https:\/\/example.com/,
    );
  });

  test('无法解析的字符串抛出错误', () => {
    expect(() => parseSiteUrl('not a url', fallback)).toThrow(/不是合法地址/);
  });
});

describe('parseSiteNoindex', () => {
  test('1 解析为禁止收录', () => {
    expect(parseSiteNoindex('1')).toBe(true);
  });

  test('true 不区分大小写时解析为禁止收录', () => {
    expect(parseSiteNoindex('TRUE')).toBe(true);
  });

  test('0 解析为允许收录', () => {
    expect(parseSiteNoindex('0')).toBe(false);
  });

  test('未设置时解析为允许收录', () => {
    expect(parseSiteNoindex(undefined)).toBe(false);
  });
});
