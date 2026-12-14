/**
 * 用本机 Chrome 把 web/scripts/og/template.html 渲染成 1200×630 的分享图。
 *
 * 运行：pnpm --filter @huan-tools/web run og（或根目录 pnpm run og）
 * 需要 Google Chrome 或 Chromium。可用环境变量 CHROME_PATH 指定可执行文件。
 * 中文使用 web/scripts/og/fonts 里的 Noto Sans SC，不依赖系统字体。
 */
import { spawn } from 'node:child_process';
import {
  accessSync,
  constants,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const webRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const template = resolve(webRoot, 'scripts/og/template.html');
const output = resolve(webRoot, 'public/og.png');
const width = 1200;
const height = 630;

const chromeCandidates = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/local/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter((path) => path);

function chromePath() {
  for (const path of chromeCandidates) {
    try {
      accessSync(path, constants.X_OK);
      return path;
    } catch {
      // 这个路径不可执行，试下一个。
    }
  }
  throw new Error('找不到 Chrome。设置 CHROME_PATH 后重试。');
}

function launchChrome(executable, userDataDir) {
  const proc = spawn(
    executable,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--font-render-hinting=slight',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      '--window-size=1200,630',
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  let stderr = '';
  proc.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });
  return { proc, stderr: () => stderr };
}

async function debuggingPort(userDataDir) {
  const portFile = resolve(userDataDir, 'DevToolsActivePort');
  const started = Date.now();
  while (Date.now() - started < 15000) {
    try {
      const text = readFileSync(portFile, 'utf8');
      const port = Number(text.split('\n')[0]);
      if (port > 0) return port;
    } catch {
      await delay(50);
    }
  }
  throw new Error('Chrome 没有打开调试端口。');
}

function delay(ms) {
  return new Promise((resolvePromise) => {
    setTimeout(resolvePromise, ms);
  });
}

function openSocket(url) {
  const ws = new WebSocket(url);
  let nextId = 0;
  const pending = new Map();
  const events = new Map();
  const ready = new Promise((resolvePromise, reject) => {
    ws.addEventListener('open', () => resolvePromise());
    ws.addEventListener('error', () => reject(new Error('无法连接 Chrome')));
  });
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id) {
      settleCall(pending, message);
      return;
    }
    const waiters = events.get(message.method) ?? [];
    events.delete(message.method);
    for (const resolvePromise of waiters) resolvePromise(message.params ?? {});
  });
  return {
    ready,
    send(method, params = {}) {
      const id = ++nextId;
      return new Promise((resolvePromise, reject) => {
        pending.set(id, { resolve: resolvePromise, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    },
    once(method) {
      return new Promise((resolvePromise) => {
        const waiters = events.get(method) ?? [];
        waiters.push(resolvePromise);
        events.set(method, waiters);
      });
    },
    close() {
      ws.close();
    },
  };
}

function settleCall(pending, message) {
  const slot = pending.get(message.id);
  if (!slot) return;
  pending.delete(message.id);
  if (message.error) slot.reject(new Error(message.error.message));
  else slot.resolve(message.result);
}

async function capture(port) {
  const version = await (
    await fetch(`http://127.0.0.1:${port}/json/version`)
  ).json();
  const browser = openSocket(version.webSocketDebuggerUrl);
  await browser.ready;
  const created = await browser.send('Target.createTarget', {
    url: 'about:blank',
  });
  const page = await pageTarget(port, created.targetId);
  const session = openSocket(page.webSocketDebuggerUrl);
  await session.ready;
  await session.send('Page.enable');
  await session.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  const loaded = session.once('Page.loadEventFired');
  const navigated = await session.send('Page.navigate', {
    url: `file://${template}`,
  });
  if (navigated.errorText) throw new Error(navigated.errorText);
  await withTimeout(loaded, 10000, '模板页面没有完成加载。');
  await waitUntilPainted(session);
  const shot = await session.send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
    captureBeyondViewport: false,
    clip: { x: 0, y: 0, width, height, scale: 1 },
  });
  session.close();
  browser.close();
  return Buffer.from(shot.data, 'base64');
}

async function pageTarget(port, targetId) {
  const started = Date.now();
  while (Date.now() - started < 5000) {
    const pages = await (
      await fetch(`http://127.0.0.1:${port}/json/list`)
    ).json();
    const page = pages.find((item) => item.id === targetId);
    if (page?.webSocketDebuggerUrl) return page;
    await delay(50);
  }
  throw new Error('没有找到渲染页。');
}

function withTimeout(promise, ms, message) {
  return new Promise((resolvePromise, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolvePromise(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

async function waitUntilPainted(session) {
  const started = Date.now();
  let lastError = '页面尚未绘制。';
  while (Date.now() - started < 10000) {
    const loaded = await session.send('Runtime.evaluate', {
      expression: paintReadyExpression(),
      awaitPromise: true,
      returnByValue: true,
    });
    if (!loaded.exceptionDetails && loaded.result?.value === true) return;
    lastError = exceptionText(loaded.exceptionDetails) || lastError;
    await delay(50);
  }
  throw new Error(`分享图没有绘制完成。${lastError}`);
}

function exceptionText(details) {
  if (!details) return '';
  return details.exception?.description || details.text || '';
}

function paintReadyExpression() {
  return `(async () => {
    if (!location.href.startsWith("file:")) throw new Error("nav");
    const text = document.body?.innerText ?? "";
    if (!text.includes("打开即用的") || !text.includes("小桓工具箱")) {
      throw new Error("content");
    }
    await document.fonts.ready;
    const faces = [...document.fonts].filter((face) => face.family.includes("Noto Sans SC"));
    const pending = faces.filter((face) => face.status !== "loaded");
    if (faces.length < 6 || pending.length > 0) {
      const detail = faces.map((face) => face.status + " " + face.weight).join(" | ");
      throw new Error(detail || "font");
    }
    const images = [...document.images];
    if (images.length < 2) throw new Error("images");
    await Promise.all(images.map((img) => img.decode()));
    if (images.some((img) => img.naturalWidth === 0)) throw new Error("images");
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return true;
  })()`;
}

function assertSize(png) {
  const signature = '89504e470d0a1a0a';
  if (png.subarray(0, 8).toString('hex') !== signature) {
    throw new Error('输出不是 PNG。');
  }
  if (png.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error('PNG 缺少 IHDR。');
  }
  const actualWidth = png.readUInt32BE(16);
  const actualHeight = png.readUInt32BE(20);
  if (actualWidth !== width || actualHeight !== height) {
    throw new Error(
      `尺寸是 ${actualWidth}×${actualHeight}，应为 ${width}×${height}。`,
    );
  }
}

async function main() {
  const userDataDir = mkdtempSync(resolve(tmpdir(), 'huan-og-'));
  const chrome = launchChrome(chromePath(), userDataDir);
  try {
    const port = await debuggingPort(userDataDir);
    const png = await capture(port);
    assertSize(png);
    writeFileSync(output, png);
    process.stdout.write(`${output}\n`);
  } catch (error) {
    const detail = chrome
      .stderr()
      .split('\n')
      .filter(
        (line) => line && !line.includes('dbus') && !line.includes('DevTools'),
      )
      .join('\n');
    if (detail.trim()) process.stderr.write(`${detail}\n`);
    throw error;
  } finally {
    const exited = new Promise((resolvePromise) => {
      chrome.proc.once('exit', () => resolvePromise());
    });
    chrome.proc.kill('SIGKILL');
    await withTimeout(exited, 3000, 'Chrome 退出超时').catch(() => {});
    rmSync(userDataDir, {
      recursive: true,
      force: true,
      maxRetries: 10,
      retryDelay: 100,
    });
  }
}

await main();
