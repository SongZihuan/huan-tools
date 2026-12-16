import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { expect, test } from 'vitest';
import { layoutText } from '#/components/layout/text.ts';
import Home from './home.tsx';
import { homeText } from './home-text.ts';

function renderInRouter(element: ReactNode): string {
  return renderToStaticMarkup(createElement(MemoryRouter, null, element));
}

test('首页常见问题之后显示作者卡片', () => {
  const markup = renderInRouter(createElement(Home));

  expect(markup.indexOf(homeText.faqHeading)).toBeLessThan(
    markup.indexOf(layoutText.authorDescription),
  );
});
