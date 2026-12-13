import { expect, test } from 'vitest';
import type { LegalSite } from './site.ts';
import { article } from './terms.ts';

const site: LegalSite = {
  name: '示例工具',
  url: 'https://example.com',
  owner: '示例名称',
  supportEmail: 'help@example.com',
  legal: { operator: '示例运营者', effectiveDate: '2026-12-13' },
};

function body(value: ReturnType<typeof article>): string {
  return value.sections.flatMap((section) => section.paragraphs).join('\n');
}

test('生效日期来自 legal.effectiveDate', () => {
  expect(article(site).updated).toBe('生效日期：2026-12-13。');
});

test('服务是什么用举例说明免费的浏览器工具', () => {
  const service = article(site).sections[0];
  expect(service?.paragraphs[0]).toBe(
    '「示例工具」（https://example.com）提供在浏览器里使用的免费在线工具，例如图片处理、格式转换等。本站由个人开发者示例运营者运营，页面上的名称是示例名称。支持邮箱是 help@example.com。',
  );
});

test('适用法律为协商后再按法律规定处理', () => {
  const law = article(site).sections.find(
    (section) => section.heading === '适用法律',
  );
  expect(law?.paragraphs[0]).toBe(
    '本条款适用中华人民共和国法律。发生争议时，双方先协商；协商不成的，按法律规定处理。',
  );
});

test('小节标题不带编号', () => {
  const numbered = article(site).sections.filter((section) =>
    /^\d/.test(section.heading),
  );
  expect(numbered).toHaveLength(0);
});

test('正文不出现购买、交付、找回或退款', () => {
  expect(body(article(site))).not.toMatch(/购买|交付|找回|退款/);
});
