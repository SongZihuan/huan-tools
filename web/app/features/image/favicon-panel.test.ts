import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test } from 'vitest';
import { FaviconPanel } from './favicon-panel.tsx';
import { imageText } from './text.ts';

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
  disabled = false;

  constructor(tag: string) {
    super();
    this.tagName = tag.toUpperCase();
    this.nodeName = this.tagName;
  }

  setAttribute(name: string, value: string) {
    this.attributes.set(name, String(value));
    if (name === 'class') this.className = String(value);
    if (name === 'disabled') this.disabled = true;
  }
  removeAttribute(name: string) {
    this.attributes.delete(name);
    if (name === 'disabled') this.disabled = false;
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

function installDom(options?: { failAnchor?: boolean }): FakeDocument {
  const document = {
    nodeType: 9,
    defaultView: globalThis,
    createElement(tag: string) {
      if (options?.failAnchor && tag === 'a') {
        throw new Error('save failed');
      }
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
  return document;
}

function findButton(root: FakeNode, label: string): FakeElement | null {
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
  return found;
}

function findAlert(root: FakeNode): FakeElement | null {
  let found: FakeElement | null = null;
  walk(root, (node) => {
    if (
      !found &&
      node instanceof FakeElement &&
      node.getAttribute('role') === 'alert'
    ) {
      found = node;
    }
  });
  return found;
}

function reactProps(node: FakeElement): { onClick?: () => void } {
  const propsKey = Object.getOwnPropertyNames(node).find((name) =>
    name.startsWith('__reactProps'),
  );
  if (!propsKey) return {};
  return (
    (
      node as unknown as Record<
        string,
        {
          onClick?: () => void;
        }
      >
    )[propsKey] ?? {}
  );
}

function faviconEntry(name: string) {
  return {
    files: [
      {
        name,
        bytes: new Uint8Array([1, 2, 3]),
        mime: 'image/png',
      },
    ],
    busy: false,
    error: null,
  };
}

async function renderFaviconPanel() {
  const document = installDom({ failAnchor: true });
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container as unknown as Element);
  const render = async (name: string) => {
    await act(async () => {
      root.render(
        createElement(FaviconPanel, {
          source: null,
          entry: faviconEntry(name),
          onEntry: () => {},
        }),
      );
    });
  };
  await render('favicon-16.png');
  return { document, root, render };
}

test('Favicon 打包保存失败时出现 role=alert 的失败提示', async () => {
  const view = await renderFaviconPanel();
  const pack = findButton(view.document.body, imageText.faviconPack);
  if (!pack) throw new Error('Missing pack button');
  await act(async () => {
    reactProps(pack).onClick?.();
  });

  expect(findAlert(view.document.body)?.textContent).toBe(imageText.packFailed);
});

test('Favicon 打包失败后打包按钮重新可用', async () => {
  const view = await renderFaviconPanel();
  const pack = findButton(view.document.body, imageText.faviconPack);
  if (!pack) throw new Error('Missing pack button');
  await act(async () => {
    reactProps(pack).onClick?.();
  });
  const again = findButton(view.document.body, imageText.faviconPack);

  expect(again?.disabled).toBe(false);
});

test('Favicon 文件列表更换后打包失败提示消失', async () => {
  const view = await renderFaviconPanel();
  const pack = findButton(view.document.body, imageText.faviconPack);
  if (!pack) throw new Error('Missing pack button');
  await act(async () => {
    reactProps(pack).onClick?.();
  });
  await view.render('favicon-32.png');

  expect(findAlert(view.document.body)).toBeNull();
});
