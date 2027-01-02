import { useLocation } from 'react-router';
import { ToolPage } from '#/components/layout/index.ts';
import { DevformatTool } from '#/features/devformat/index.ts';
import { ImageTool } from '#/features/image/index.ts';
import { PdfWorkbench } from '#/features/pdf/index.ts';
import { QrcodeTool } from '#/features/qrcode/index.ts';
import { TextTool } from '#/features/text/index.ts';
import {
  devformatPathForTab,
  devformatTabForPath,
  imagePanelForPath,
  imagePathForPanel,
  pdfModeForPath,
  pdfPathForMode,
  qrcodeKindForPath,
  qrcodePathForKind,
  type ToolDefinition,
  textFocusForPath,
  textPathForFocus,
  toolByPathname,
  toolLandingPage,
  tools,
} from '#/features/tools/index.ts';
import {
  notFoundMeta,
  type PublicPage,
  pageMeta,
  publicPage,
  type ToolPagePath,
  webApplicationJsonLd,
} from '#/lib/site-meta.ts';
import { type LandingSlug, landingPages } from './landings/index.ts';
import { landingText } from './landings/text.ts';

export function meta({ location }: { location: { pathname: string } }) {
  const resolved = resolveToolRoute(location.pathname);
  return resolved ? pageMeta(resolved.page) : notFoundMeta();
}

export default function ToolRoute() {
  const { pathname } = useLocation();
  const resolved = resolveToolRoute(pathname);
  if (!resolved) return null;
  const { content, landing, page, tool } = resolved;
  return (
    <ToolPage
      tool={tool}
      currentPath={page.path}
      heading={landing ? page.heading : undefined}
      description={landing ? page.description : undefined}
    >
      <script type="application/ld+json">{webApplicationJsonLd(page)}</script>
      {toolBody(tool, pathname)}
      {landing ? (
        <LandingInformation slug={landing.slug} content={content} />
      ) : null}
    </ToolPage>
  );
}

function resolveToolRoute(pathname: string) {
  const landing = toolLandingPage(pathname);
  const tool = landing
    ? tools.find((item) => item.id === landing.toolId)
    : toolByPathname(pathname);
  if (!tool) return null;
  const path = toolPagePath(pathname, tool.id);
  if (!path) return null;
  const page = toolPublicPage(path);
  if (!page) return null;
  if (landing) {
    return { content: landingPages[landing.slug], landing, page, tool };
  }
  return { content: undefined, landing: undefined, page, tool };
}

function toolBody(tool: ToolDefinition, pathname: string) {
  if (tool.id === 'devformat') {
    return (
      <DevformatTool
        tab={devformatTabForPath(pathname)}
        tabHref={devformatPathForTab}
      />
    );
  }
  if (tool.id === 'image') {
    const panel = imagePanelForPath(pathname);
    return <ImageTool panel={panel} panelHref={imagePathForPanel} />;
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

function toolPagePath(
  pathname: string,
  id: string | undefined,
): ToolPagePath | null {
  const landing = toolLandingPage(pathname);
  if (landing) return landing.path;
  if (id === 'image') return '/image/';
  if (id === 'devformat') return '/devformat/';
  if (id === 'qrcode') return '/qrcode/';
  if (id === 'text') return '/text/';
  if (id === 'pdf') return '/pdf/';
  return null;
}

function toolPublicPage(path: ToolPagePath): PublicPage | null {
  const landing = toolLandingPage(path);
  if (landing) return landingPages[landing.slug].page;
  if (
    path === '/image/' ||
    path === '/devformat/' ||
    path === '/qrcode/' ||
    path === '/text/' ||
    path === '/pdf/'
  ) {
    return publicPage(path);
  }
  return null;
}

function LandingInformation({
  slug,
  content,
}: {
  slug: LandingSlug;
  content: (typeof landingPages)[LandingSlug];
}) {
  return (
    <div className="mt-10 flex flex-col gap-10 sm:mt-12 sm:gap-12">
      <section aria-labelledby={`${slug}-usage`}>
        <h2
          id={`${slug}-usage`}
          className="font-heading text-2xl font-semibold tracking-tight"
        >
          {landingText.usageHeading}
        </h2>
        <p className="text-muted-foreground mt-3 text-base leading-7">
          {content.usage}
        </p>
      </section>
      <section aria-labelledby={`${slug}-faq`}>
        <h2
          id={`${slug}-faq`}
          className="font-heading text-2xl font-semibold tracking-tight"
        >
          {landingText.faqHeading}
        </h2>
        <dl className="divide-border mt-4 divide-y border-y">
          {content.faqs.map((item) => (
            <div key={item.question} className="py-5">
              <dt className="font-medium">{item.question}</dt>
              <dd className="text-muted-foreground mt-2 text-base leading-7">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
