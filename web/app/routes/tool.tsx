import { useLocation } from 'react-router';
import { ToolPage } from '#/components/layout/index.ts';
import { toolByPathname, toolPath } from '#/features/tools/index.ts';
import { pageMeta, pageTitle } from '#/lib/site-meta.ts';

export function meta({ location }: { location: { pathname: string } }) {
  const tool = toolByPathname(location.pathname);
  if (!tool) {
    return pageMeta(
      {
        path: '/404/',
        title: pageTitle('页面不存在'),
        description: '页面不存在',
      },
      { noindex: true },
    );
  }
  return pageMeta({
    path: toolPath(tool),
    title: pageTitle(tool.title),
    description: tool.description,
  });
}

export default function ToolRoute() {
  const { pathname } = useLocation();
  const tool = toolByPathname(pathname);
  if (!tool) return null;
  const Body = tool.Component;
  return (
    <ToolPage tool={tool}>
      <Body />
    </ToolPage>
  );
}
