import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { expect, test } from 'vitest';
import { qrcodeText } from '#/features/qrcode/index.ts';
import ToolRoute from './tool.tsx';

type FakeEvent = {
  type: string;
  bubbles: boolean;
  target: FakeNode | null;
  preventDefault: () => void;
  stopPropagation: () => void;
};

type Listener = (event: FakeEvent) => void;

class FakeNode {
  childNodes: FakeNode[] = [];
  parentNode: FakeNode | null = null;
  nodeType = 1;
  nodeName = '';
  ownerDocument: FakeDocument | null = null;
  listeners = new Map<string, Listener[]>();

  appendChild(child: FakeNode): FakeNode {
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }

  removeChild(child: FakeNode | null): FakeNode | null {
    if (!child) return child;
    this.childNodes = this.childNodes.filter((node) => node !== child);
    child.parentNode = null;
    return child;
  }

  insertBefore(child: FakeNode, ref: FakeNode | null): FakeNode {
    child.parentNode = this;
    const index = ref ? this.childNodes.indexOf(ref) : -1;
    if (index < 0) this.childNodes.push(child);
    else this.childNodes.splice(index, 0, child);
    return child;
  }

  addEventListener(type: string, listener: Listener): void {
    const list = this.listeners.get(type) ?? [];
    list.push(listener);
    this.listeners.set(type, list);
  }

  removeEventListener(type: string, listener: Listener): void {
    this.listeners.set(
      type,
      (this.listeners.get(type) ?? []).filter((item) => item !== listener),
    );
  }

  dispatchEvent(event: FakeEvent): boolean {
    event.target ??= this;
    for (const listener of this.listeners.get(event.type) ?? []) {
      listener(event);
    }
    if (event.bubbles && this.parentNode) this.parentNode.dispatchEvent(event);
    return true;
  }

  get firstChild(): FakeNode | null {
    return this.childNodes[0] ?? null;
  }

  get lastChild(): FakeNode | null {
    return this.childNodes.at(-1) ?? null;
  }

  get nextSibling(): FakeNode | null {
    if (!this.parentNode) return null;
    const index = this.parentNode.childNodes.indexOf(this);
    return this.parentNode.childNodes[index + 1] ?? null;
  }

  get previousSibling(): FakeNode | null {
    if (!this.parentNode) return null;
    const index = this.parentNode.childNodes.indexOf(this);
    return this.parentNode.childNodes[index - 1] ?? null;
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

  override get textContent(): string {
    return this.nodeValue;
  }
}

class FakeElement extends FakeNode {
  tagName: string;
  attributes = new Map<string, string>();
  style = { setProperty() {}, removeProperty() {} };
  namespaceURI = 'http://www.w3.org/1999/xhtml';
  className = '';

  constructor(tag: string) {
    super();
    this.tagName = tag.toUpperCase();
    this.nodeName = this.tagName;
  }

  setAttribute(name: string, value: string): void {
    this.attributes.set(name, String(value));
    if (name === 'class') this.className = String(value);
  }

  removeAttribute(name: string): void {
    this.attributes.delete(name);
  }

  getAttribute(name: string): string | null {
    return this.attributes.get(name) ?? null;
  }

  hasAttribute(name: string): boolean {
    return this.attributes.has(name);
  }

  override get textContent(): string {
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

  click(): void {
    this.dispatchEvent({
      type: 'click',
      bubbles: true,
      target: this,
      preventDefault() {},
      stopPropagation() {},
    });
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

function walk(node: FakeNode, visit: (node: FakeNode) => void): void {
  visit(node);
  for (const child of node.childNodes) walk(child, visit);
}

function installDom(): FakeDocument {
  const document: FakeDocument = {
    nodeType: 9,
    documentElement: null as unknown as FakeElement,
    body: null as unknown as FakeElement,
    defaultView: globalThis,
    createElement(tag: string) {
      const element = new FakeElement(tag);
      element.ownerDocument = document;
      return element;
    },
    createElementNS(_ns: string, tag: string) {
      return document.createElement(tag);
    },
    createTextNode(text: string) {
      const node = new FakeText(text);
      node.ownerDocument = document;
      return node;
    },
    createComment(text: string) {
      const node = new FakeText(text);
      node.nodeType = 8;
      node.nodeName = '#comment';
      node.ownerDocument = document;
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
  };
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

async function renderQrcodeRoute(): Promise<{
  document: FakeDocument;
  root: Root;
  navigate: (path: string) => Promise<void>;
}> {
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
  expect(view.document.getElementById('qr-ssid')).not.toBeNull();

  await view.navigate('/logo-qrcode/');

  expect(view.document.getElementById('qr-url')).not.toBeNull();
  view.root.unmount();
});
