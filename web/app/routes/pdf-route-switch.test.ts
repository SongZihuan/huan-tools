import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { expect, test } from 'vitest';
import { pdfText } from '#/features/pdf/index.ts';
import PdfPage from './pdf-page.tsx';
import PdfShell from './pdf-shell.tsx';

type FakeEvent = {
  type: string;
  bubbles: boolean;
  button: number;
  metaKey: boolean;
  altKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  defaultPrevented: boolean;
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
  localName: string;
  multiple = false;
  attributes = new Map<string, string>();
  style = { setProperty() {}, removeProperty() {} };
  namespaceURI = 'http://www.w3.org/1999/xhtml';
  className = '';
  value = '';

  constructor(tag: string) {
    super();
    this.tagName = tag.toUpperCase();
    this.localName = tag.toLowerCase();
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
  const event: FakeEvent = {
    type,
    bubbles: true,
    button: 0,
    metaKey: false,
    altKey: false,
    ctrlKey: false,
    shiftKey: false,
    defaultPrevented: false,
    target,
    currentTarget: target,
    preventDefault() {
      event.defaultPrevented = true;
    },
    stopPropagation() {},
  };
  return event;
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

function findFileInput(root: FakeNode, multiple: boolean): FakeElement | null {
  let found: FakeElement | null = null;
  walk(root, (node) => {
    if (
      !found &&
      node instanceof FakeElement &&
      node.tagName === 'INPUT' &&
      node.multiple === multiple
    ) {
      found = node;
    }
  });
  return found;
}

function findLink(root: FakeNode, href: string): FakeElement {
  let found: FakeElement | null = null;
  walk(root, (node) => {
    if (
      !found &&
      node instanceof FakeElement &&
      node.tagName === 'A' &&
      node.getAttribute('href') === href
    ) {
      found = node;
    }
  });
  if (!found) throw new Error(`Missing link: ${href}`);
  return found;
}

async function renderPdfRoute(initialPath: string) {
  const document = installDom();
  const container = document.createElement('div');
  document.body.appendChild(container);
  const router = createMemoryRouter(
    [
      {
        Component: PdfShell,
        children: [
          { path: '/pdf/', Component: PdfPage },
          { path: '/pdf-merge/', Component: PdfPage },
          { path: '/pdf-split/', Component: PdfPage },
        ],
      },
    ],
    { initialEntries: [initialPath] },
  );
  const root = createRoot(container as unknown as Element);
  await act(async () => {
    root.render(createElement(RouterProvider, { router }));
  });
  return { document, root, router };
}

test('从 /pdf/ 点击拆分标签后地址变为 /pdf-split/', async () => {
  const view = await renderPdfRoute('/pdf/');
  await act(async () => {
    findLink(view.document.body, '/pdf-split/').click();
  });
  expect(view.router.state.location.pathname).toBe('/pdf-split/');
  view.root.unmount();
});

test('从 /pdf-merge/ 点击拆分标签后地址变为 /pdf-split/', async () => {
  const view = await renderPdfRoute('/pdf-merge/');
  expect(view.document.body.textContent).toContain(pdfText.split);
  await act(async () => {
    findLink(view.document.body, '/pdf-split/').click();
  });
  expect(view.router.state.location.pathname).toBe('/pdf-split/');
  view.root.unmount();
});

test('从 /pdf-split/ 点击合并标签后地址变为 /pdf-merge/', async () => {
  const view = await renderPdfRoute('/pdf-split/');
  await act(async () => {
    findLink(view.document.body, '/pdf-merge/').click();
  });
  expect(view.router.state.location.pathname).toBe('/pdf-merge/');
  view.root.unmount();
});

test('从 /pdf-merge/ 切到 /pdf-split/ 后合并面板仍挂在文档中', async () => {
  const view = await renderPdfRoute('/pdf-merge/');
  await act(async () => {
    findLink(view.document.body, '/pdf-split/').click();
  });
  expect(findFileInput(view.document.body, true)).not.toBeNull();
  view.root.unmount();
});
