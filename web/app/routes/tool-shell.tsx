import { Outlet, useLocation } from 'react-router';
import { ToolPage } from '#/components/layout/index.ts';
import { DevformatTool } from '#/features/devformat/index.ts';
import { ImageTool } from '#/features/image/index.ts';
import { PdfWorkbench } from '#/features/pdf/index.ts';
import { QrcodeTool } from '#/features/qrcode/index.ts';
import { TextTool } from '#/features/text/index.ts';
import {
  devformatPathForTab,
  devformatTabForPath,
  featurePublicPage,
  imagePanelForPath,
  imagePathForPanel,
  pdfModeForPath,
  pdfPathForMode,
  qrcodeKindForPath,
  qrcodePathForKind,
  type ToolDefinition,
  textFocusForPath,
  textPathForFocus,
  toolFeaturePage,
  tools,
} from '#/features/tools/index.ts';
import { webApplicationJsonLd } from '#/lib/site-meta.ts';

/** 所有功能页共用的统一外壳。同一工具内切换功能时保持组件挂载，已填内容或已选文件得以保留。 */
export default function ToolShell() {
  const { pathname } = useLocation();
  const feature = toolFeaturePage(pathname);
  const tool = feature
    ? tools.find((item) => item.id === feature.toolId)
    : undefined;
  if (!feature || !tool) return null;
  const page = featurePublicPage(feature);
  return (
    <ToolPage
      tool={tool}
      currentPath={feature.path}
      heading={page.heading}
      description={page.description}
      usage={feature.usage}
      faqs={feature.faqs}
      sectionIdPrefix={feature.slug}
    >
      <script type="application/ld+json">{webApplicationJsonLd(page)}</script>
      <ToolBody key={tool.id} tool={tool} pathname={pathname} />
      <Outlet />
    </ToolPage>
  );
}

function ToolBody({
  tool,
  pathname,
}: {
  tool: ToolDefinition;
  pathname: string;
}) {
  if (tool.id === 'devformat') {
    return (
      <DevformatTool
        tab={devformatTabForPath(pathname)}
        tabHref={devformatPathForTab}
      />
    );
  }
  if (tool.id === 'image') {
    return (
      <ImageTool
        panel={imagePanelForPath(pathname)}
        panelHref={imagePathForPanel}
      />
    );
  }
  if (tool.id === 'qrcode') {
    return (
      <QrcodeTool
        kind={qrcodeKindForPath(pathname)}
        routePath={pathname}
        kindHref={qrcodePathForKind}
      />
    );
  }
  if (tool.id === 'text') {
    return (
      <TextTool
        focus={textFocusForPath(pathname)}
        focusHref={textPathForFocus}
      />
    );
  }
  if (tool.id === 'pdf') {
    return (
      <PdfWorkbench mode={pdfModeForPath(pathname)} modeHref={pdfPathForMode} />
    );
  }
  const Body = tool.Component;
  return <Body />;
}
