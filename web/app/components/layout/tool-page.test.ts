import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { expect, test } from 'vitest';
import { tools } from '#/features/tools/index.ts';
import { layoutText } from './text.ts';
import { ToolPage } from './tool-page.tsx';

function renderInRouter(element: ReactNode): string {
  return renderToStaticMarkup(createElement(MemoryRouter, null, element));
}

function renderImageToolPage(contentMarker?: string): string {
  const imageTool = tools.find((tool) => tool.id === 'image');
  if (!imageTool) throw new Error('The image tool is required for this test.');
  const toolPageProps = {
    tool: imageTool,
    children: createElement('div', null, contentMarker),
  };
  return renderInRouter(createElement(ToolPage, toolPageProps));
}

function discoverMarkup(markup: string): string {
  const start = markup.indexOf('aria-labelledby="discover-more"');
  if (start < 0) throw new Error('Discover section not found in markup.');
  return markup.slice(start);
}

test('工具页作者卡片位于工具内容和发现区域之间', () => {
  const contentMarker = 'tool-content-marker';
  const markup = renderImageToolPage(contentMarker);

  expect(markup.indexOf(contentMarker)).toBeLessThan(
    markup.indexOf(layoutText.authorDescription),
  );
  expect(markup.indexOf(layoutText.authorDescription)).toBeLessThan(
    markup.indexOf(layoutText.discoverTitle),
  );
});

test('工具页发现区域副标题使用布局文案常量', () => {
  const markup = renderImageToolPage();

  expect(discoverMarkup(markup)).toContain(layoutText.discoverDescription);
});

test('工具页发现区域不含站外链接', () => {
  const markup = renderImageToolPage();

  expect(discoverMarkup(markup)).not.toContain('href="https://');
});

test('工具页发现区域保留全部工具入口', () => {
  const markup = renderImageToolPage();

  expect(discoverMarkup(markup)).toContain(layoutText.allTools);
});
