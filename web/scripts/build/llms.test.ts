import { expect, test } from 'vitest';
import {
  toolLandingPages,
  toolPublicPath,
  toolPublicPaths,
  toolSlugs,
} from '../../app/features/tools/paths.ts';
import { canonicalUrl, publicPage } from '../../app/lib/site-meta.ts';
import { homeText } from '../../app/routes/home-text.ts';
import { llmsTxt } from './llms.ts';

test('llms.txt 页面与工具区包含首页链接与首页标题', () => {
  const content = llmsTxt();
  expect(content).toContain(
    `- [首页](${canonicalUrl('/')})：${homeText.title}。`,
  );
});

test.each(
  toolSlugs.filter((slug) => toolPublicPaths().includes(toolPublicPath(slug))),
)('llms.txt 页面与工具区包含仍公开的工具级 path %s 的链接与说明', (slug) => {
  const page = publicPage(toolPublicPath(slug) as '/image/' | '/devformat/');
  const content = llmsTxt();
  expect(content).toContain(
    `- [${page.heading}](${canonicalUrl(page.path)})：${page.ogDescription}`,
  );
});

test.each(['/qrcode/', '/text/', '/pdf/'] as const)(
  'llms.txt 不含已撤掉的工具级 path %s',
  (path) => {
    expect(llmsTxt()).not.toContain(canonicalUrl(path));
  },
);

test.each(toolLandingPages)(
  'llms.txt 页面与工具区包含独立落地页 $slug 的链接与一句话说明',
  (page) => {
    const content = llmsTxt();
    expect(content).toContain(
      `- [${page.title}](${canonicalUrl(page.path)})：${page.summary}`,
    );
  },
);

test.each(['/privacy/', '/terms/'] as const)(
  'llms.txt 页面与工具区包含法务页 %s 链接',
  (path) => {
    const page = publicPage(path);
    const content = llmsTxt();
    expect(content).toContain(
      `- [${page.heading}](${canonicalUrl(page.path)})`,
    );
  },
);

test('llms.txt 传入自定义 origin 时改写所有页面链接域名', () => {
  const origin = 'https://preview.example.com';
  const content = llmsTxt(origin);
  for (const page of toolLandingPages) {
    expect(content).toContain(`(${origin}${page.path})`);
  }
});

test('llms.txt 常见问题区包含首页全部 FAQ 问答', () => {
  const content = llmsTxt();
  for (const item of homeText.faqs) {
    expect(content).toContain(`- ${item.question}${item.answer}`);
  }
});
