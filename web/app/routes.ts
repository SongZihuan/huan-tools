import {
  index,
  layout,
  type RouteConfig,
  route,
} from '@react-router/dev/routes';
import { toolFeaturePages } from '#/features/tools/index.ts';

export default [
  index('routes/home.tsx'),
  layout('routes/tool-shell.tsx', [
    ...toolFeaturePages.map((page) =>
      route(page.slug, 'routes/feature-page.tsx', {
        id: `feature-${page.slug}`,
      }),
    ),
  ]),
  route('privacy', 'routes/privacy.tsx'),
  route('terms', 'routes/terms.tsx'),
  route('404', 'routes/not-found.tsx'),
] satisfies RouteConfig;
