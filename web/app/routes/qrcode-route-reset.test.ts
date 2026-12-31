import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { expect, test } from 'vitest';
import { qrcodeText } from '#/features/qrcode/index.ts';
import ToolRoute from './tool.tsx';

type FakeEvent = {
  type: string;
  bubbles: boolean;
  target: FakeNode | null;
  currentTarget: FakeNode | null;
  preventDefault: () => void;
  stopPropagation: () => void;
};

class FakeNode {
  childNodes: FakeNode[] = [];
  parentNode: FakeNode | null = null;
  nodeType = 1;
  nodeName = '';
  ownerDocument: FakeDocument | null = null;
  listeners = new Map<string, ((event: FakeEvent) => void)[]>();

  appendChild(child: FakeNode) {
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }

  removeChild(child: FakeNode | null) {
    if (!child) return child;
    this.childNodes = this.childNodes.filter((node) => node !== child);
    child.parentNode = null;
    return child;
  }

  insertBefore(child: FakeNode, ref: FakeNode | null) {
    child.parentNode = this;
    const index = ref ? this.childNodes.indexOf(ref) : -1;
    if (index < 0) this.childNodes.push(child);
    else this.childNodes.splice(index, 0, child);
    return child;
  }

  addEventListener(type: string, listener: (event: FakeEvent) => void) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
  }

  removeEventListener(type: string, listener: (event: FakeEvent) => void) {
    this.listeners.set(
      type,
      (this.listeners.get(type) ?? []).filter((item) => item !== listener),
    );
  }

  dispatchEvent(event: FakeEvent) {
    event.target ??= this;
    event.currentTarget = this;
    for (const listener of this.listeners.get(event.type) ?? [])
      listener(event);
    if (event.bubbles) this.parentNode?.dispatchEvent(event);
    return true;
  }

  get firstChild(): FakeNode | null {
    return this.childNodes[0] ?? null;
  }
  get lastChild(): FakeNode | null {
    return this.childNodes.at(-1) ?? null;
  }
  get nextSibling(): FakeNode | null {
    const list = this.parentNode?.childNodes ?? [];
    return list[list.indexOf(this) + 1] ?? null;
  }
  get previousSibling(): FakeNode | null {
    const list = this.parentNode?.childNodes ?? [];
    return list[list.indexOf(this) - 1] ?? null;
  }
  get textContent(): string {
    return this.childNodes.map((node) => node.textContent).join('');
  }
}

class FakeText extends FakeNode {
  nodeType = 3;
  nodeName = '#text';
  nodeValue: string;
  constructor(text: string) {
    super();
    this.nodeValue = text;
  }
  override get textContent() {
    return this.nodeValue;
  }
}

class FakeElement extends FakeNode {
  tagName: string;
  attributes = new Map<string, string>();
  style = { setProperty() {}, removeProperty() {} };
  namespaceURI = 'http://www.w3.org/1999/xhtml';
  className = '';
  value = '';

  constructor(tag: string) {
    super();
    this.tagName = tag.toUpperCase();
    this.nodeName = this.tagName;
  }

  setAttribute(name: string, value: string) {
    this.attributes.set(name, String(value));
    if (name === 'class') this.className = String(value);
  }
  removeAttribute(name: string) {
    this.attributes.delete(name);
  }
  getAttribute(name: string) {
    return this.attributes.get(name) ?? null;
  }
  hasAttribute(name: string) {
    return this.attributes.has(name);
  }
  override get textContent() {
    return this.childNodes.map((node) => node.textContent).join('');
  }
  override set textContent(value: string) {
    this.childNodes = [];
    if (value) this.appendChild(new FakeText(String(value)));
  }
  set innerHTML(html: string) {
    this.childNodes = [];
    if (html.includes('<script')) {
      const script = this.ownerDocument?.createElement('script');
      if (script) this.appendChild(script);
    }
  }
  click() {
    this.dispatchEvent(fakeEvent('click', this));
  }
}

type FakeDocument = {
  nodeType: number;
  documentElement: FakeElement;
  body: FakeElement;
  defaultView: typeof globalThis;
  createElement: (tag: string) => FakeElement;
  createElementNS: (ns: string, tag: string) => FakeElement;
  createTextNode: (text: string) => FakeText;
  createComment: (text: string) => FakeText;
  addEventListener: () => void;
  removeEventListener: () => void;
  getElementById: (id: string) => FakeElement | null;
};

function fakeEvent(type: string, target: FakeNode): FakeEvent {
  return {
    type,
    bubbles: true,
    target,
    currentTarget: target,
    preventDefault() {},
    stopPropagation() {},
  };
}

function walk(node: FakeNode, visit: (node: FakeNode) => void) {
  visit(node);
  for (const child of node.childNodes) walk(child, visit);
}

function installDom(): FakeDocument {
  const document = {
    nodeType: 9,
    defaultView: globalThis,
    createElement(tag: string) {
      const element = new FakeElement(tag);
      element.ownerDocument = document as FakeDocument;
      return element;
    },
    createElementNS(_ns: string, tag: string) {
      return document.createElement(tag);
    },
    createTextNode(text: string) {
      return new FakeText(text);
    },
    createComment(text: string) {
      const node = new FakeText(text);
      node.nodeType = 8;
      node.nodeName = '#comment';
      return node;
    },
    addEventListener() {},
    removeEventListener() {},
    getElementById(id: string) {
      let found: FakeElement | null = null;
      walk(document.body, (node) => {
        if (
          !found &&
          node instanceof FakeElement &&
          node.getAttribute('id') === id
        ) {
          found = node;
        }
      });
      return found;
    },
  } as FakeDocument;
  document.documentElement = document.createElement('html');
  document.body = document.createElement('body');
  document.documentElement.appendChild(document.body);
  Object.assign(globalThis, {
    document,
    window: globalThis,
    HTMLElement: FakeElement,
    HTMLIFrameElement: class {},
    Node: FakeNode,
    addEventListener() {},
    removeEventListener() {},
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    requestAnimationFrame: (callback: FrameRequestCallback) =>
      setTimeout(callback, 0),
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  Object.defineProperty(globalThis, 'location', {
    configurable: true,
    value: { hostname: 'localhost', port: '', origin: 'http://localhost' },
  });
  return document;
}

function findButton(root: FakeNode, label: string): FakeElement {
  let found: FakeElement | null = null;
  walk(root, (node) => {
    if (
      !found &&
      node instanceof FakeElement &&
      node.tagName === 'BUTTON' &&
      node.textContent === label
    ) {
      found = node;
    }
  });
  if (!found) throw new Error(`Missing button: ${label}`);
  return found;
}

async function renderQrcodeRoute() {
  const document = installDom();
  const container = document.createElement('div');
  document.body.appendChild(container);
  const router = createMemoryRouter(
    [
      { path: '/qrcode/', Component: ToolRoute },
      { path: '/logo-qrcode/', Component: ToolRoute },
    ],
    { initialEntries: ['/qrcode/'] },
  );
  const root = createRoot(container as unknown as Element);
  await act(async () => {
    root.render(createElement(RouterProvider, { router }));
  });
  return {
    document,
    root,
    navigate: async (path: string) => {
      await act(async () => {
        await router.navigate(path);
      });
    },
  };
}

test('从 /qrcode/ 手选 Wi-Fi 后进入 /logo-qrcode/ 会回到网址选项卡', async () => {
  const view = await renderQrcodeRoute();
  await act(async () => {
    findButton(view.document.body, qrcodeText.kinds.wifi).click();
  });
  await view.navigate('/logo-qrcode/');
  expect(view.document.getElementById('qr-url')).not.toBeNull();
  view.root.unmount();
});

test('从 /qrcode/ 进入 /logo-qrcode/ 后仍保留已填写的网址', async () => {
  const view = await renderQrcodeRoute();
  const input = view.document.getElementById('qr-url');
  if (!input) throw new Error('Missing url input');
  await act(async () => {
    input.value = 'https://example.com';
    const propsKey = Object.getOwnPropertyNames(input).find((name) =>
      name.startsWith('__reactProps'),
    );
    const props = propsKey
      ? (
          input as unknown as Record<
            string,
            { onChange?: (event: { currentTarget: FakeElement }) => void }
          >
        )[propsKey]
      : undefined;
    props?.onChange?.({ currentTarget: input });
  });
  await view.navigate('/logo-qrcode/');
  expect(view.document.getElementById('qr-url')?.value).toBe(
    'https://example.com',
  );
  view.root.unmount();
});
