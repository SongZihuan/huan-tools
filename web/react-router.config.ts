import { join } from 'node:path';
import type { Config } from '@react-router/dev/config';
import { writeHeaders } from './scripts/build/headers.ts';
import { writeLlms } from './scripts/build/llms.ts';
import { placeNotFoundPage } from './scripts/build/not-found-page.ts';
import { writeRedirects } from './scripts/build/redirects.ts';
import { writeRobots } from './scripts/build/robots.ts';
import { writeSitemap } from './scripts/build/sitemap.ts';

export default {
  ssr: false,
  prerender: true,
  async buildEnd({ reactRouterConfig }) {
    const client = join(reactRouterConfig.buildDirectory, 'client');
    placeNotFoundPage(client);
    writeHeaders(client);
    writeLlms(client);
    writeRobots(client);
    writeSitemap(client);
    writeRedirects(client);
  },
} satisfies Config;
