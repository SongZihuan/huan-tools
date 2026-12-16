import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import config from '#config' with { type: 'json' };
import { AuthorCard } from './author-card.tsx';
import { layoutText } from './text.ts';

function renderAuthorCard(): string {
  return renderToStaticMarkup(createElement(AuthorCard));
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

test('作者卡片主站链接带 author_card 来源参数', () => {
  const markup = renderAuthorCard();
  const mainSiteLink = markup.match(/<a\b[^>]*>主站<\/a>/)?.[0];

  expect(mainSiteLink).toContain(
    'href="https://song-zh.com/?utm_source=huan-tools&amp;utm_medium=referral&amp;utm_content=author_card"',
  );
});

test('作者卡片主站链接带 author_card placement', () => {
  const markup = renderAuthorCard();
  const mainSiteLink = markup.match(/<a\b[^>]*>主站<\/a>/)?.[0];

  expect(mainSiteLink).toContain('data-outbound-placement="author_card"');
});

test('作者卡片 X 链接指向配置的 X 账号', () => {
  const markup = renderAuthorCard();
  const xLink = markup.match(/<a\b[^>]*>X<\/a>/)?.[0];

  expect(xLink).toContain('href="https://x.com/songzihuan0630"');
});

test('作者卡片 X 链接带 author_card placement', () => {
  const markup = renderAuthorCard();
  const xLink = markup.match(/<a\b[^>]*>X<\/a>/)?.[0];

  expect(xLink).toContain('data-outbound-placement="author_card"');
});

test('作者卡片 App 官网生成器链接保留来源参数', () => {
  const markup = renderAuthorCard();
  const appLaunchLink = markup.match(/<a\b[^>]*>App 官网生成器<\/a>/)?.[0];

  expect(appLaunchLink).toContain(
    'href="https://applaunch.song-zh.com/?utm_source=huan-tools&amp;utm_medium=referral"',
  );
});

test('作者卡片 App 官网生成器链接带 author_card placement', () => {
  const markup = renderAuthorCard();
  const appLaunchLink = markup.match(/<a\b[^>]*>App 官网生成器<\/a>/)?.[0];

  expect(appLaunchLink).toContain('data-outbound-placement="author_card"');
});
