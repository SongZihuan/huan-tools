import { expect, test } from 'vitest';
import { article } from './privacy.ts';
import type { LegalSite } from './site.ts';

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

test('本地处理用举例说明工具在浏览器里完成', () => {
  const local = article(site).sections.find(
    (section) => section.heading === '本地处理',
  );
  expect(local?.paragraphs[0]).toBe(
    '本站提供的在线工具（例如图片处理、格式转换等）都在你的浏览器本地完成。',
  );
});

test('我们是谁写明站名、网址、运营者、页面名称和邮箱', () => {
  const who = article(site).sections[0];
  expect(who?.paragraphs[0]).toBe(
    '本页说明「示例工具」（https://example.com）如何处理你的信息。本站由个人开发者示例运营者运营，页面上的名称是示例名称。联系邮箱是 help@example.com。',
  );
});

test('小节标题不带编号', () => {
  const numbered = article(site).sections.filter((section) =>
    /^\d/.test(section.heading),
  );
  expect(numbered).toHaveLength(0);
});

test('包含未成年人一节', () => {
  const headings = article(site).sections.map((section) => section.heading);
  expect(headings).toContain('未成年人');
});

test('访问统计写明 Cloudflare Web Analytics', () => {
  expect(body(article(site))).toContain('Cloudflare Web Analytics');
});

test('访问统计写明 Google Analytics 4', () => {
  expect(body(article(site))).toContain('Google Analytics 4');
});

test('访问统计写明经 /hz 转发到美国的 PostHog', () => {
  expect(body(article(site))).toContain(
    '请求先发到本站的 /hz，再由同源代理转发到 PostHog 位于美国的服务器。',
  );
});

test('访问统计写明 PostHog 记录页面浏览和离开且关闭自动点击采集、录屏和热图', () => {
  const text = body(article(site));
  expect(text).toContain('PostHog 记录页面浏览和离开');
  expect(text).toContain('关闭了自动点击采集、会话录屏和热图');
});

test('谁会接触信息点名 Cloudflare, Inc.', () => {
  expect(body(article(site))).toContain('Cloudflare, Inc.（美国）');
});

test('正文不出现付款、订单、退款或恢复码', () => {
  expect(body(article(site))).not.toMatch(/付款|订单|退款|恢复码/);
});
