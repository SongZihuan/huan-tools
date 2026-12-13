import { describe, expect, test } from 'vitest';
import config from '../../../config.json' with { type: 'json' };
import { privacyDocument, termsDocument } from './sections.ts';
import { legalText } from './text.ts';

function body(document: {
  sections: readonly { paragraphs: readonly string[] }[];
}) {
  return document.sections.flatMap((section) => section.paragraphs).join('\n');
}

describe('隐私政策', () => {
  test('第一节标题为生效日期', () => {
    expect(privacyDocument().sections[0]?.heading).toBe(
      `1. ${legalText.privacy.effectiveHeading}`,
    );
  });

  test('生效日期读取 legal.effectiveDate', () => {
    expect(privacyDocument().sections[0]?.paragraphs[0]).toBe(
      legalText.privacy.effective(config.site.legal.effectiveDate),
    );
  });

  test('我们是谁写明站名、运营者与网址', () => {
    expect(privacyDocument().sections[1]?.paragraphs[0]).toBe(
      legalText.privacy.who(
        config.site.name,
        config.site.legal.operator,
        config.site.url,
      ),
    );
  });

  test('本地处理说明文件不上传到本站服务器', () => {
    expect(privacyDocument().sections[2]?.paragraphs[0]).toBe(
      legalText.privacy.local,
    );
  });

  test('谁会接触信息点名 Cloudflare, Inc.', () => {
    expect(privacyDocument().sections[3]?.paragraphs[0]).toBe(
      legalText.privacy.access,
    );
  });

  test('访问统计说明 PostHog 经 /hz 转发', () => {
    expect(privacyDocument().sections[4]?.paragraphs[0]).toBe(
      legalText.privacy.stats[0],
    );
  });

  test('访问统计声明不记录文件内容', () => {
    expect(privacyDocument().sections[4]?.paragraphs[1]).toBe(
      legalText.privacy.stats[1],
    );
  });

  test('访问统计说明 Cookie 与拦截器', () => {
    expect(privacyDocument().sections[4]?.paragraphs[2]).toBe(
      legalText.privacy.stats[2],
    );
  });

  test('保存多久说明本站不保存文件', () => {
    expect(privacyDocument().sections[5]?.paragraphs[0]).toBe(
      legalText.privacy.retention,
    );
  });

  test('你的权利使用 supportEmail', () => {
    expect(privacyDocument().sections[6]?.paragraphs[0]).toBe(
      legalText.privacy.rights(config.site.supportEmail),
    );
  });

  test('变更和联系使用 supportEmail', () => {
    expect(privacyDocument().sections[7]?.paragraphs[0]).toBe(
      legalText.privacy.changes(config.site.supportEmail),
    );
  });

  test('共 8 节', () => {
    expect(privacyDocument().sections).toHaveLength(8);
  });

  test('正文不含间隔号', () => {
    expect(body(privacyDocument()).includes('·')).toBe(false);
  });

  test('正文不含退款', () => {
    expect(body(privacyDocument()).includes('退款')).toBe(false);
  });
});

describe('服务条款', () => {
  test('生效日期读取 legal.effectiveDate', () => {
    expect(termsDocument().sections[0]?.paragraphs[0]).toBe(
      legalText.terms.effective(config.site.legal.effectiveDate),
    );
  });

  test('服务是什么写明站名', () => {
    expect(termsDocument().sections[1]?.paragraphs[0]).toBe(
      legalText.terms.service(config.site.name),
    );
  });

  test('你的责任为定稿文案', () => {
    expect(termsDocument().sections[2]?.paragraphs[0]).toBe(
      legalText.terms.duty,
    );
  });

  test('免责声明为定稿文案', () => {
    expect(termsDocument().sections[3]?.paragraphs[0]).toBe(
      legalText.terms.disclaimer,
    );
  });

  test('适用法律为定稿文案', () => {
    expect(termsDocument().sections[4]?.paragraphs[0]).toBe(
      legalText.terms.law,
    );
  });

  test('变更和联系使用 supportEmail', () => {
    expect(termsDocument().sections[5]?.paragraphs[0]).toBe(
      legalText.terms.changes(config.site.supportEmail),
    );
  });

  test('共 6 节', () => {
    expect(termsDocument().sections).toHaveLength(6);
  });

  test('正文不含订单', () => {
    expect(body(termsDocument()).includes('订单')).toBe(false);
  });

  test('正文不含退款', () => {
    expect(body(termsDocument()).includes('退款')).toBe(false);
  });
});
