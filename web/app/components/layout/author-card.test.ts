import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import config from '#config' with { type: 'json' };
import { AuthorCard } from './author-card.tsx';
import { layoutText } from './text.ts';

function renderAuthorCard(): string {
  return renderToStaticMarkup(createElement(AuthorCard));
}

function authorHomeAnchor(markup: string): string | undefined {
  return markup.match(/<a\b[^>]*>[\s\S]*?<\/a>/)?.[0];
}

test('作者卡片头像使用站点配置中的头像', () => {
  const markup = renderAuthorCard();

  expect(markup).toContain(`src="${config.site.avatar}"`);
});

test('作者卡片名称使用站点配置中的站长名称', () => {
  const markup = renderAuthorCard();

  expect(markup).toContain(config.site.owner);
});

test('作者卡片介绍文案使用布局文案常量', () => {
  const markup = renderAuthorCard();

  expect(markup).toContain(layoutText.authorDescription);
});

test('作者卡片前往链接带 author_card 来源参数', () => {
  const markup = renderAuthorCard();
  const authorHomeLink = authorHomeAnchor(markup);

  expect(authorHomeLink).toContain(
    'href="https://song-zh.com/?utm_source=huan-tools&amp;utm_medium=referral&amp;utm_content=author_card"',
  );
});

test('作者卡片前往链接带 author_card placement', () => {
  const markup = renderAuthorCard();
  const authorHomeLink = authorHomeAnchor(markup);

  expect(authorHomeLink).toContain('data-outbound-placement="author_card"');
});

test('作者卡片前往链接在新标签页打开', () => {
  const markup = renderAuthorCard();
  const authorHomeLink = authorHomeAnchor(markup);

  expect(authorHomeLink).toContain('target="_blank"');
});

test('作者卡片前往链接 rel 为 noopener', () => {
  const markup = renderAuthorCard();
  const authorHomeLink = authorHomeAnchor(markup);

  expect(authorHomeLink).toContain('rel="noopener"');
});

test('作者卡片前往链接不含 noreferrer', () => {
  const markup = renderAuthorCard();
  const authorHomeLink = authorHomeAnchor(markup);

  expect(authorHomeLink).not.toContain('noreferrer');
});

test('作者卡片前往按钮文案使用布局文案常量', () => {
  const markup = renderAuthorCard();

  expect(markup).toContain(layoutText.visitAuthor);
});

test('作者卡片导航 aria-label 使用布局文案常量', () => {
  const markup = renderAuthorCard();

  expect(markup).toContain(`aria-label="${layoutText.authorHomeLabel}"`);
});

test('作者卡片只渲染一条站外链接', () => {
  const markup = renderAuthorCard();
  const outboundLinks = markup.match(/<a\b[^>]*>/g) ?? [];

  expect(outboundLinks).toHaveLength(1);
});
