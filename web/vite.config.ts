import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';
import { copyrightYearAt } from './app/lib/copyright.ts';
import { siteNoindex, siteUrl } from './app/lib/site-url.ts';
import { HASHED_ASSETS_DIR } from './scripts/build/hashed-assets.ts';

const webRoot = fileURLToPath(new URL('.', import.meta.url));
const apiRoot = fileURLToPath(new URL('../api', import.meta.url));

/** 只读 API 目录的 .env 文件，不合并当前进程的 HOST/PORT。 */
export function loadApiListenEnv(
  apiDir: string,
  mode: string,
): { HOST?: string; PORT?: string } {
  const merged: Record<string, string> = {};
  for (const file of [
    '.env',
    '.env.local',
    `.env.${mode}`,
    `.env.${mode}.local`,
  ]) {
    const path = resolve(apiDir, file);
    if (!existsSync(path)) continue;
    const parsed = parseEnv(readFileSync(path, 'utf8'));
    if (parsed.HOST) merged.HOST = parsed.HOST;
    if (parsed.PORT) merged.PORT = parsed.PORT;
  }
  return { HOST: merged.HOST, PORT: merged.PORT };
}

/** 开发代理目标：优先 BACKEND_URL，否则跟随 API 的 HOST 与 PORT。 */
export function apiProxyTarget(input: {
  backendUrl?: string;
  host?: string;
  port?: string;
}): string {
  const backendUrl = input.backendUrl?.trim();
  if (backendUrl) return backendUrl;
  const host = input.host?.trim() || '127.0.0.1';
  const port = input.port?.trim() || '8788';
  const hostname =
    host.includes(':') && !host.startsWith('[') ? `[${host}]` : host;
  return `http://${hostname}:${port}`;
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, webRoot, '');
  const apiEnv = loadApiListenEnv(apiRoot, mode);
  return {
    plugins: [tailwindcss(), reactRouter()],
    define: {
      __SITE_URL__: JSON.stringify(siteUrl),
      __SITE_NOINDEX__: JSON.stringify(siteNoindex),
      __COPYRIGHT_YEAR__: JSON.stringify(copyrightYearAt(new Date())),
    },
    resolve: { dedupe: ['react', 'react-dom'] },
    ssr: { noExternal: ['@base-ui/react', '@base-ui/utils'] },
    build: { assetsInlineLimit: 0, assetsDir: HASHED_ASSETS_DIR },
    server: {
      host: env.HOST || '127.0.0.1',
      port: Number(env.PORT || 5173),
      strictPort: true,
      proxy: {
        '/api': {
          target: apiProxyTarget({
            backendUrl: env.BACKEND_URL,
            host: apiEnv.HOST,
            port: apiEnv.PORT,
          }),
          changeOrigin: false,
        },
      },
    },
  };
});
