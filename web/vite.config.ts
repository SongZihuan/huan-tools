import { fileURLToPath } from 'node:url';
import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';
import { siteNoindex, siteUrl } from './app/lib/site-url.ts';
import { HASHED_ASSETS_DIR } from './scripts/build/hashed-assets.ts';

const webRoot = fileURLToPath(new URL('.', import.meta.url));
const apiRoot = fileURLToPath(new URL('../api', import.meta.url));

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
  const apiEnv = loadEnv(mode, apiRoot, '');
  return {
    plugins: [tailwindcss(), reactRouter()],
    define: {
      __SITE_URL__: JSON.stringify(siteUrl),
      __SITE_NOINDEX__: JSON.stringify(siteNoindex),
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
