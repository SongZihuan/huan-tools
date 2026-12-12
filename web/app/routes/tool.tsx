import { useLocation } from 'react-router';
import { ToolPage } from '#/components/layout/index.ts';
import { toolByPathname } from '#/features/tools/index.ts';
import {
  notFoundMeta,
  pageMeta,
  publicPage,
  type ToolPagePath,
  webApplicationJsonLd,
} from '#/lib/site-meta.ts';

export function meta({ location }: { location: { pathname: string } }) {
  const tool = toolByPathname(location.pathname);
  const path = toolPagePath(tool?.id);
  if (!path) return notFoundMeta();
  return pageMeta(publicPage(path));
}

export default function ToolRoute() {
  const { pathname } = useLocation();
  const tool = toolByPathname(pathname);
  const path = toolPagePath(tool?.id);
  if (!tool || !path) return null;
  const Body = tool.Component;
  return (
    <ToolPage tool={tool}>
      <script type="application/ld+json">{webApplicationJsonLd(path)}</script>
      <Body />
    </ToolPage>
  );
}

function toolPagePath(id: string | undefined): ToolPagePath | null {
  if (id === 'image') return '/image/';
  if (id === 'devformat') return '/devformat/';
  return null;
}
