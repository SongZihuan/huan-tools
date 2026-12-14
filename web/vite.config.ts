import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';
import { siteNoindex, siteUrl } from './app/lib/site-url.ts';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [tailwindcss(), reactRouter()],
    define: {
      __SITE_URL__: JSON.stringify(siteUrl),
      __SITE_NOINDEX__: JSON.stringify(siteNoindex),
    },
    resolve: { dedupe: ['react', 'react-dom'] },
    ssr: { noExternal: ['@base-ui/react', '@base-ui/utils'] },
    build: { assetsInlineLimit: 0 },
    server: {
      host: env.HOST || '127.0.0.1',
      port: Number(env.PORT || 5173),
      strictPort: true,
      proxy: {
        '/api': {
          target: env.BACKEND_URL || 'http://127.0.0.1:8788',
          changeOrigin: false,
        },
      },
    },
  };
});
