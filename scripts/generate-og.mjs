/**
 * 绘制全站 OG 分享图，写入 web/public/og.png。
 *
 * 依赖本机 Chrome，以及可显示中文的字体（WenQuanYi Micro Hei 或 Droid Sans Fallback）。
 * 运行：node scripts/generate-og.mjs
 */
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const WIDTH = 1200;
const HEIGHT = 630;
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = resolve(root, 'scripts/og-card.html');
const outPath = resolve(root, 'web/public/og.png');

const chrome = [
  process.env.CHROME_PATH,
  '/opt/google/chrome/chrome',
  '/usr/local/bin/google-chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((path) => path && existsSync(path));

if (!chrome) {
  throw new Error('找不到 Chrome，请设置 CHROME_PATH');
}

const dir = mkdtempSync(resolve(tmpdir(), 'huan-og-'));
const shot = resolve(dir, 'shot.png');
const profile = resolve(dir, 'profile');

try {
  const result = spawnSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--hide-scrollbars',
      '--no-first-run',
      '--disable-extensions',
      '--force-device-scale-factor=1',
      `--user-data-dir=${profile}`,
      `--window-size=${WIDTH},${HEIGHT}`,
      `--screenshot=${shot}`,
      `file://${htmlPath}`,
    ],
    { encoding: 'utf8', timeout: 20000 },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(result.stderr || `Chrome 退出码 ${result.status}`);
  }
  const png = readFileSync(shot);
  const size = pngSize(png);
  if (size.width !== WIDTH || size.height !== HEIGHT) {
    throw new Error(
      `分享图尺寸为 ${size.width}×${size.height}，需要 ${WIDTH}×${HEIGHT}`,
    );
  }
  writeFileSync(outPath, png);
} finally {
  rmSync(dir, { recursive: true, force: true });
}

function pngSize(png) {
  const signature = '89504e470d0a1a0a';
  if (png.subarray(0, 8).toString('hex') !== signature) {
    throw new Error('Chrome 没有写出 PNG');
  }
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}
