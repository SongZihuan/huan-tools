import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { expect, test } from 'vitest';
import { ToolPage } from '#/components/layout/index.ts';
import { DevformatTool, devformatText } from '#/features/devformat/index.ts';
import { ImageTool } from '#/features/image/index.ts';
import { PdfWorkbench, pdfText } from '#/features/pdf/index.ts';
import { QrcodeTool, qrcodeText } from '#/features/qrcode/index.ts';
import { TextTool, textToolText } from '#/features/text/index.ts';
import {
  devformatPathForTab,
  devformatTabPaths,
  imagePanelPaths,
  imagePathForPanel,
  pdfModeForPath,
  pdfModePaths,
  pdfPathForMode,
  qrcodeKindForPath,
  qrcodeKindPaths,
  qrcodePathForKind,
  textFocusForPath,
  textFocusPaths,
  textPathForFocus,
  toolLandingPages,
  toolLandingsFor,
  toolPath,
  tools,
} from '#/features/tools/index.ts';
import Home from './home.tsx';

function renderInRouter(element: ReactNode): string {
  return renderToStaticMarkup(createElement(MemoryRouter, null, element));
}

function discoverMarkup(markup: string): string {
  const start = markup.indexOf('aria-labelledby="discover-more"');
  if (start < 0) throw new Error('Discover section not found in markup.');
  return markup.slice(start);
}

test('首页输出指向所有主工具与独立落地页的 a href 链接', () => {
  const markup = renderInRouter(createElement(Home));

  for (const tool of tools) {
    expect(markup).toContain(`href="${toolPath(tool)}"`);
  }
  for (const page of toolLandingPages) {
    expect(markup).toContain(`href="${page.path}"`);
  }
});

test.each([
  ['qrcode', '/url-qrcode/'],
  ['text', '/word-count/'],
  ['pdf', '/pdf-merge/'],
] as const)('首页 %s 卡片链接等于默认功能 path %s', (toolId, path) => {
  const tool = tools.find((item) => item.id === toolId);
  if (!tool) throw new Error(`The ${toolId} tool is required.`);
  const markup = renderInRouter(createElement(Home));

  expect(toolPath(tool)).toBe(path);
  expect(markup).toContain(`href="${path}"`);
});

test('首页不含已撤掉的工具级 path', () => {
  const markup = renderInRouter(createElement(Home));

  expect(markup).not.toContain('href="/qrcode/"');
  expect(markup).not.toContain('href="/text/"');
  expect(markup).not.toContain('href="/pdf/"');
});

test('首页二维码卡片标签链接到全部功能 path', () => {
  const markup = renderInRouter(createElement(Home));

  expect(toolLandingsFor('qrcode').map((page) => page.path)).toEqual([
    '/url-qrcode/',
    '/wifi-qrcode/',
    '/text-qrcode/',
    '/logo-qrcode/',
  ]);
  expect(markup).toContain('href="/url-qrcode/"');
  expect(markup).toContain('href="/wifi-qrcode/"');
  expect(markup).toContain('href="/text-qrcode/"');
  expect(markup).toContain('href="/logo-qrcode/"');
});

test('QrcodeTool 传入 kindHref 时每个选项卡渲染为对应功能 path 的 a href 链接', () => {
  const markup = renderInRouter(
    createElement(QrcodeTool, {
      kind: 'url',
      kindHref: qrcodePathForKind,
    }),
  );

  expect(markup).toContain(`href="${qrcodeKindPaths.url}"`);
  expect(markup).toContain(`href="${qrcodeKindPaths.text}"`);
  expect(markup).toContain(`href="${qrcodeKindPaths.wifi}"`);
});

test('首页文本卡片标签链接到全部功能 path', () => {
  const markup = renderInRouter(createElement(Home));

  expect(toolLandingsFor('text').map((page) => page.path)).toEqual([
    '/word-count/',
    '/clean-spaces/',
    '/width-convert/',
  ]);
  expect(markup).toContain('href="/word-count/"');
  expect(markup).toContain('href="/clean-spaces/"');
  expect(markup).toContain('href="/width-convert/"');
});

test('TextTool 传入 focusHref 时每个功能渲染为对应功能 path 的 a href 链接', () => {
  const markup = renderInRouter(
    createElement(TextTool, {
      focus: 'count',
      focusHref: textPathForFocus,
    }),
  );

  for (const path of Object.values(textFocusPaths)) {
    expect(markup).toContain(`href="${path}"`);
  }
});

test('首页 PDF 卡片标签链接到合并与拆分功能 path', () => {
  const markup = renderInRouter(createElement(Home));

  expect(toolLandingsFor('pdf').map((page) => page.path)).toEqual([
    '/pdf-merge/',
    '/pdf-split/',
  ]);
  expect(markup).toContain('href="/pdf-merge/"');
  expect(markup).toContain('href="/pdf-split/"');
});

test('DevformatTool 传入 tabHref 时每个标签渲染为对应落地页的 a href 链接', () => {
  const markup = renderInRouter(
    createElement(DevformatTool, {
      tab: 'json',
      tabHref: devformatPathForTab,
    }),
  );

  for (const path of Object.values(devformatTabPaths)) {
    expect(markup).toContain(`href="${path}"`);
  }
});

test('DevformatTool 在 timestamp 路径静态渲染时只输出时间戳面板', () => {
  const markup = renderInRouter(
    createElement(DevformatTool, {
      tab: 'timestamp',
      tabHref: devformatPathForTab,
    }),
  );

  expect(markup).toContain(devformatText.timestamp.toDate);
  expect(markup).not.toContain(devformatText.json.sortKeys);
  expect(markup).not.toContain(devformatText.base64.urlSafe);
  expect(markup).not.toContain(devformatText.url.modeLabel);
});

test('二维码工具页底部发现区块列出其他主工具且不包含自身', () => {
  const qrcode = tools.find((tool) => tool.id === 'qrcode');
  if (!qrcode) throw new Error('The qrcode tool is required.');

  const props = {
    tool: qrcode,
    currentPath: '/url-qrcode/',
    children: createElement('div'),
  };
  const markup = renderInRouter(createElement(ToolPage, props));
  const discover = discoverMarkup(markup);

  expect(discover).not.toContain('href="/url-qrcode/"');
  expect(discover).toContain('href="/devformat/"');
  expect(discover).toContain('href="/word-count/"');
});

test('PdfWorkbench 传入 modeHref 时合并与拆分标签互相渲染 a href 链接', () => {
  const markup = renderInRouter(
    createElement(PdfWorkbench, {
      mode: 'merge',
      modeHref: pdfPathForMode,
    }),
  );

  expect(markup).toContain(`href="${pdfModePaths.merge}"`);
  expect(markup).toContain(`href="${pdfModePaths.split}"`);
});

test('PdfWorkbench 在拆分路径静态渲染时输出完整工具的合并与拆分标签', () => {
  const markup = renderInRouter(
    createElement(PdfWorkbench, {
      mode: pdfModeForPath('/pdf-split/'),
      modeHref: pdfPathForMode,
    }),
  );

  expect(markup).toContain(pdfText.merge);
  expect(markup).toContain(pdfText.split);
  expect(markup).toContain(pdfText.chooseFiles);
});

test('ImageTool 传入 panelHref 时压缩与 Favicon 标签互相渲染 a href 链接', () => {
  const markup = renderInRouter(
    createElement(ImageTool, {
      panel: 'encode',
      panelHref: imagePathForPanel,
    }),
  );

  expect(markup).toContain(`href="${imagePanelPaths.encode}"`);
  expect(markup).toContain(`href="${imagePanelPaths.favicon}"`);
});

test('ToolPage 在 /json/ 底部发现区块列出其他独立落地页且不包含自身', () => {
  const devformat = tools.find((tool) => tool.id === 'devformat');
  if (!devformat) throw new Error('The devformat tool is required.');

  const props = {
    tool: devformat,
    currentPath: '/json/',
    children: createElement('div'),
  };
  const markup = renderInRouter(createElement(ToolPage, props));
  const discover = discoverMarkup(markup);

  expect(discover).not.toContain('href="/json/"');
  expect(discover).toContain('href="/devformat/"');
  for (const page of toolLandingPages) {
    if (page.path !== '/json/') {
      expect(discover).toContain(`href="${page.path}"`);
    }
  }
});

test('TextTool 静态渲染时输出文本输入框和字数标签', () => {
  const markup = renderInRouter(createElement(TextTool));

  expect(markup).toContain(textToolText.input);
  expect(markup).toContain('id="text-input"');
  expect(markup).toContain(textToolText.words);
});

test.each(['/word-count/', '/clean-spaces/', '/width-convert/'] as const)(
  'TextTool 在 %s 静态渲染时输出完整清理与转换按钮',
  (path) => {
    const markup = renderInRouter(
      createElement(TextTool, {
        focus: textFocusForPath(path),
        focusHref: textPathForFocus,
      }),
    );

    expect(markup).toContain(textToolText.words);
    expect(markup).toContain(textToolText.actions.spaces);
    expect(markup).toContain(textToolText.actions.blankLines);
    expect(markup).toContain(textToolText.actions.toHalf);
    expect(markup).toContain(textToolText.actions.toFull);
    expect(markup).toContain('id="text-input"');
  },
);

test('QrcodeTool 在 Wi-Fi 路径静态渲染时只输出 Wi-Fi 字段', () => {
  const markup = renderInRouter(
    createElement(QrcodeTool, {
      kind: qrcodeKindForPath('/wifi-qrcode/'),
    }),
  );

  expect(markup).toContain(qrcodeText.wifiSsid);
  expect(markup).toContain('id="qr-ssid"');
  expect(markup).not.toContain('id="qr-url"');
  expect(markup).not.toContain('id="qr-text"');
});

test('QrcodeTool 在文本路径静态渲染时只输出文本字段', () => {
  const markup = renderInRouter(
    createElement(QrcodeTool, {
      kind: qrcodeKindForPath('/text-qrcode/'),
    }),
  );

  expect(markup).toContain(qrcodeText.textLabel);
  expect(markup).toContain('id="qr-text"');
  expect(markup).not.toContain('id="qr-url"');
  expect(markup).not.toContain('id="qr-ssid"');
});

test('QrcodeTool 在带 Logo 路径静态渲染时输出网址字段和中心 Logo', () => {
  const markup = renderInRouter(
    createElement(QrcodeTool, {
      kind: qrcodeKindForPath('/logo-qrcode/'),
    }),
  );

  expect(markup).toContain(qrcodeText.urlLabel);
  expect(markup).toContain('id="qr-url"');
  expect(markup).toContain(qrcodeText.logo);
  expect(markup).not.toContain('id="qr-ssid"');
});

test('ToolPage 在 /favicon/ 底部发现区块链接到 /image/ 与其他落地页且不包含自身', () => {
  const image = tools.find((tool) => tool.id === 'image');
  if (!image) throw new Error('The image tool is required.');

  const props = {
    tool: image,
    currentPath: '/favicon/',
    children: createElement('div'),
  };
  const markup = renderInRouter(createElement(ToolPage, props));
  const discover = discoverMarkup(markup);

  expect(discover).not.toContain('href="/favicon/"');
  expect(discover).toContain('href="/image/"');
  for (const page of toolLandingPages) {
    if (page.path !== '/favicon/') {
      expect(discover).toContain(`href="${page.path}"`);
    }
  }
});

test('ToolPage 在 /wifi-qrcode/ 底部发现区块链接到其他功能 path 且不包含自身', () => {
  const qrcode = tools.find((tool) => tool.id === 'qrcode');
  if (!qrcode) throw new Error('The qrcode tool is required.');

  const props = {
    tool: qrcode,
    currentPath: '/wifi-qrcode/',
    children: createElement('div'),
  };
  const markup = renderInRouter(createElement(ToolPage, props));
  const discover = discoverMarkup(markup);

  expect(discover).not.toContain('href="/wifi-qrcode/"');
  expect(discover).toContain('href="/url-qrcode/"');
  for (const page of toolLandingPages) {
    if (page.path !== '/wifi-qrcode/') {
      expect(discover).toContain(`href="${page.path}"`);
    }
  }
});
