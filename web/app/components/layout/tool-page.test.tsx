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

test('工具页作者卡片位于工具内容和发现区域之间', () => {
  const imageTool = tools.find((tool) => tool.id === 'image');
  if (!imageTool) throw new Error('The image tool is required for this test.');
  const contentMarker = 'tool-content-marker';
  const markup = renderInRouter(
    <ToolPage tool={imageTool}>
      <div>{contentMarker}</div>
    </ToolPage>,
  );

  expect(markup.indexOf(contentMarker)).toBeLessThan(
    markup.indexOf(layoutText.authorDescription),
  );
  expect(markup.indexOf(layoutText.authorDescription)).toBeLessThan(
    markup.indexOf(layoutText.discoverTitle),
  );
});
