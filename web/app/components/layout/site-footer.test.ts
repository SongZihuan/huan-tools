import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { expect, test } from 'vitest';
import { tools } from '#/features/tools/index.ts';
import { SiteFooter } from './site-footer.tsx';
import { ToolPage } from './tool-page.tsx';

function renderInRouter(element: ReactNode): string {
  return renderToStaticMarkup(createElement(MemoryRouter, null, element));
}

function appLaunchAnchor(markup: string): string | undefined {
  return markup.match(/<a\b[^>]*>App 官网生成器<\/a>/)?.[0];
}

test('页脚 App 官网生成器链接指向带来源标记的首页', () => {
  const markup = renderInRouter(createElement(SiteFooter));

  expect(appLaunchAnchor(markup)).toContain(
    'href="https://applaunch.song-zh.com/?utm_source=huan-tools&amp;utm_medium=referral"',
  );
});

test('页脚 App 官网生成器链接在当前标签页打开', () => {
  const markup = renderInRouter(createElement(SiteFooter));

  expect(appLaunchAnchor(markup)).not.toContain('target=');
});

test('页脚 App 官网生成器链接紧邻代码小桓之后', () => {
  const markup = renderInRouter(createElement(SiteFooter));

  const ownerLinkEnd = markup.indexOf('</a>', markup.indexOf('>代码小桓</a>'));
  expect(markup.slice(ownerLinkEnd + 4)).toMatch(
    /^<a\b[^>]*>App 官网生成器<\/a>/,
  );
});

test('页脚主站链接带 footer 来源和 placement', () => {
  const markup = renderInRouter(createElement(SiteFooter));
  const ownerLink = markup.match(/<a\b[^>]*>代码小桓<\/a>/)?.[0];

  expect(ownerLink).toContain(
    'href="https://song-zh.com/?utm_source=huan-tools&amp;utm_medium=referral&amp;utm_content=footer"',
  );
  expect(ownerLink).toContain('data-outbound-placement="footer"');
});

test('页脚 App 官网生成器链接标记 footer placement', () => {
  const markup = renderInRouter(createElement(SiteFooter));

  expect(appLaunchAnchor(markup)).toContain('data-outbound-placement="footer"');
});

test('工具页发现更多区域不显示 App 官网生成器', () => {
  const imageTool = tools.find((tool) => tool.id === 'image');
  if (!imageTool) throw new Error('The image tool is required for this test.');

  const toolPageProps = { tool: imageTool, children: createElement('div') };
  const markup = renderInRouter(createElement(ToolPage, toolPageProps));

  expect(markup).not.toContain('App 官网生成器');
});

test('工具页发现区域主站链接带 discover 来源和 placement', () => {
  const imageTool = tools.find((tool) => tool.id === 'image');
  if (!imageTool) throw new Error('The image tool is required for this test.');

  const toolPageProps = { tool: imageTool, children: createElement('div') };
  const markup = renderInRouter(createElement(ToolPage, toolPageProps));
  const ownerLink = markup.match(/<a\b[^>]*>代码小桓<\/a>/)?.[0];

  expect(ownerLink).toContain(
    'href="https://song-zh.com/?utm_source=huan-tools&amp;utm_medium=referral&amp;utm_content=discover"',
  );
  expect(ownerLink).toContain('data-outbound-placement="discover"');
});
