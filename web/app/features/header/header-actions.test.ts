import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { expect, test } from 'vitest';
import { HeaderActions } from './header-actions.tsx';

function renderHeaderActions(): string {
  return renderToStaticMarkup(
    createElement(MemoryRouter, null, createElement(HeaderActions)),
  );
}

test('页头代码小桓链接带 header 来源和 placement', () => {
  const markup = renderHeaderActions();
  const ownerLink = markup.match(
    /<a\b[^>]*>[\s\S]*?代码小桓[\s\S]*?<\/a>/,
  )?.[0];

  expect(ownerLink).toContain(
    'href="https://song-zh.com/?utm_source=huan-tools&amp;utm_medium=referral&amp;utm_content=header"',
  );
  expect(ownerLink).toContain('data-outbound-placement="header"');
});

test('页头代码小桓链接仅保留 noopener 并在新标签页打开', () => {
  const markup = renderHeaderActions();
  const ownerLink = markup.match(
    /<a\b[^>]*>[\s\S]*?代码小桓[\s\S]*?<\/a>/,
  )?.[0];

  expect(ownerLink).toContain('target="_blank"');
  expect(ownerLink).toContain('rel="noopener"');
  expect(ownerLink).not.toContain('noreferrer');
});
