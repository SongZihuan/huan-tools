import { index, type RouteConfig, route } from '@react-router/dev/routes';
import { toolLandingPages, tools } from '#/features/tools/index.ts';

export default [
  index('routes/home.tsx'),
  ...tools.map((tool) =>
    route(tool.slug, 'routes/tool.tsx', { id: `tool-${tool.id}` }),
  ),
  ...toolLandingPages.map((page) =>
    route(page.slug, 'routes/tool.tsx', { id: `tool-landing-${page.slug}` }),
  ),
  route('privacy', 'routes/privacy.tsx'),
  route('terms', 'routes/terms.tsx'),
  route('404', 'routes/not-found.tsx'),
] satisfies RouteConfig;
