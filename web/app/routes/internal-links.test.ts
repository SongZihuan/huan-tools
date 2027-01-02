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
  toolFeaturePages,
  toolFeaturesFor,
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

test('首页输出指向各工具默认功能页与全部功能页的 a href 链接', () => {
  const markup = renderInRouter(createElement(Home));

  for (const tool of tools) {
    expect(markup).toContain(`href="${toolPath(tool)}"`);
  }
  for (const page of toolFeaturePages) {
    expect(markup).toContain(`href="${page.path}"`);
  }
});

test('首页二维码卡片标签链接到全部功能 path', () => {
  const markup = renderInRouter(createElement(Home));

  expect(toolFeaturesFor('qrcode').map((page) => page.path)).toEqual([
    '/url-qrcode/',
    '/wifi-qrcode/',
    '/text-qrcode/',
    '/logo-qrcode/',
  ]);
  expect(markup).not.toContain('href="/qrcode/"');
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

test('首页 PDF 卡片标签链接到合并与拆分功能 path', () => {
  const markup = renderInRouter(createElement(Home));

  expect(toolFeaturesFor('pdf').map((page) => page.path)).toEqual([
    '/pdf-merge/',
    '/pdf-split/',
  ]);
  expect(markup).not.toContain('href="/pdf/"');
  expect(markup).toContain('href="/pdf-merge/"');
  expect(markup).toContain('href="/pdf-split/"');
});

test('DevformatTool 传入 tabHref 时每个标签渲染为对应功能页的 a href 链接', () => {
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

test('二维码功能页底部发现区块列出其他功能页且不包含自身', () => {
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
  expect(discover).not.toContain('href="/qrcode/"');
  expect(discover).toContain('href="/json/"');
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

test('ImageTool 传入 panelHref 时压缩、格式转换与 Favicon 标签互相渲染 a href 链接', () => {
  const markup = renderInRouter(
    createElement(ImageTool, {
      panel: 'compress',
      panelHref: imagePathForPanel,
    }),
  );

  expect(markup).toContain(`href="${imagePanelPaths.compress}"`);
  expect(markup).toContain(`href="${imagePanelPaths.convert}"`);
  expect(markup).toContain(`href="${imagePanelPaths.favicon}"`);
});

test('ToolPage 在 /json/ 底部发现区块列出其他功能页且不包含自身', () => {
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
  expect(discover).not.toContain('href="/devformat/"');
  for (const page of toolFeaturePages) {
    if (page.path !== '/json/') {
      expect(discover).toContain(`href="${page.path}"`);
    }
  }
});

test('TextTool 传入 focusHref 时三个功能标签渲染为对应功能 path 的 a href 链接', () => {
  const markup = renderInRouter(
    createElement(TextTool, {
      focus: 'count',
      focusHref: textPathForFocus,
    }),
  );

  expect(markup).toContain(`href="${textFocusPaths.count}"`);
  expect(markup).toContain(`href="${textFocusPaths.spaces}"`);
  expect(markup).toContain(`href="${textFocusPaths.width}"`);
});

test('TextTool 在字数统计路径静态渲染时输出完整文本工具', () => {
  const markup = renderInRouter(
    createElement(TextTool, {
      focus: textFocusForPath('/word-count/'),
    }),
  );

  expect(markup).toContain(textToolText.words);
  expect(markup).toContain(textToolText.actions.spaces);
  expect(markup).toContain(textToolText.actions.toHalf);
});

test('TextTool 在去除空格空行路径静态渲染时输出完整文本工具', () => {
  const markup = renderInRouter(
    createElement(TextTool, {
      focus: textFocusForPath('/clean-spaces/'),
    }),
  );

  expect(markup).toContain(textToolText.actions.spaces);
  expect(markup).toContain(textToolText.actions.blankLines);
  expect(markup).toContain(textToolText.actions.toHalf);
});

test('TextTool 在全角半角路径静态渲染时输出完整文本工具', () => {
  const markup = renderInRouter(
    createElement(TextTool, {
      focus: textFocusForPath('/width-convert/'),
    }),
  );

  expect(markup).toContain(textToolText.actions.toHalf);
  expect(markup).toContain(textToolText.actions.toFull);
  expect(markup).toContain(textToolText.actions.spaces);
});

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

test('ToolPage 在 /favicon/ 底部发现区块列出其他功能页且不包含自身', () => {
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
  expect(discover).not.toContain('href="/image/"');
  for (const page of toolFeaturePages) {
    if (page.path !== '/favicon/') {
      expect(discover).toContain(`href="${page.path}"`);
    }
  }
});

test('ToolPage 在 /wifi-qrcode/ 底部发现区块列出其他功能页且不包含自身', () => {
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
  expect(discover).not.toContain('href="/qrcode/"');
  for (const page of toolFeaturePages) {
    if (page.path !== '/wifi-qrcode/') {
      expect(discover).toContain(`href="${page.path}"`);
    }
  }
});
