import {
  index,
  layout,
  type RouteConfig,
  route,
} from '@react-router/dev/routes';
import { toolLandingPages, tools } from '#/features/tools/index.ts';

const pdfLandingPages = toolLandingPages.filter(
  (page) => page.toolId === 'pdf',
);
const qrcodeLandingPages = toolLandingPages.filter(
  (page) => page.toolId === 'qrcode',
);

export default [
  index('routes/home.tsx'),
  ...tools
    .filter((tool) => tool.id !== 'pdf' && tool.id !== 'qrcode')
    .map((tool) =>
      route(tool.slug, 'routes/tool.tsx', { id: `tool-${tool.id}` }),
    ),
  layout('routes/qrcode-shell.tsx', [
    route('qrcode', 'routes/qrcode-page.tsx', { id: 'tool-qrcode' }),
    ...qrcodeLandingPages.map((page) =>
      route(page.slug, 'routes/qrcode-page.tsx', {
        id: `tool-landing-${page.slug}`,
      }),
    ),
  ]),
  layout('routes/pdf-shell.tsx', [
    route('pdf', 'routes/pdf-page.tsx', { id: 'tool-pdf' }),
    ...pdfLandingPages.map((page) =>
      route(page.slug, 'routes/pdf-page.tsx', {
        id: `tool-landing-${page.slug}`,
      }),
    ),
  ]),
  ...toolLandingPages
    .filter((page) => page.toolId !== 'pdf' && page.toolId !== 'qrcode')
    .map((page) =>
      route(page.slug, 'routes/tool.tsx', { id: `tool-landing-${page.slug}` }),
    ),
  route('privacy', 'routes/privacy.tsx'),
  route('terms', 'routes/terms.tsx'),
  route('404', 'routes/not-found.tsx'),
] satisfies RouteConfig;
