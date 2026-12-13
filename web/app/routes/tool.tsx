import { useLocation } from 'react-router';
import { ToolPage } from '#/components/layout/index.ts';
import { DevformatTool } from '#/features/devformat/index.ts';
import { ImageTool } from '#/features/image/index.ts';
import {
  toolByPathname,
  toolLandingPage,
  tools,
} from '#/features/tools/index.ts';
import {
  notFoundMeta,
  pageMeta,
  publicPage,
  type ToolPagePath,
  webApplicationJsonLd,
} from '#/lib/site-meta.ts';
import { toolLandingHeadings, toolLandingText } from './text.ts';

export function meta({ location }: { location: { pathname: string } }) {
  const landing = toolLandingPage(location.pathname);
  const tool = landing
    ? tools.find((item) => item.id === landing.toolId)
    : toolByPathname(location.pathname);
  const path = toolPagePath(location.pathname, tool?.id);
  if (!path) return notFoundMeta();
  return pageMeta(publicPage(path));
}

export default function ToolRoute() {
  const { pathname } = useLocation();
  const landing = toolLandingPage(pathname);
  const tool = landing
    ? tools.find((item) => item.id === landing.toolId)
    : toolByPathname(pathname);
  const path = toolPagePath(pathname, tool?.id);
  if (!tool || !path) return null;
  const page = publicPage(path);
  const Body = tool.Component;
  const landingBody = landing ? (
    landing.toolId === 'devformat' ? (
      <DevformatTool defaultTab={landing.tab} />
    ) : (
      <ImageTool initialPanel="favicon" />
    )
  ) : (
    <Body />
  );
  return (
    <ToolPage
      tool={tool}
      heading={landing ? page.heading : undefined}
      description={landing ? page.description : undefined}
    >
      <script type="application/ld+json">{webApplicationJsonLd(path)}</script>
      {landing ? (
        <div className="flex flex-col gap-16 sm:gap-20">
          {landingBody}
          <LandingInformation slug={landing.slug} />
        </div>
      ) : (
        landingBody
      )}
    </ToolPage>
  );
}

function toolPagePath(
  pathname: string,
  id: string | undefined,
): ToolPagePath | null {
  const landing = toolLandingPage(pathname);
  if (landing) return landing.path;
  if (id === 'image') return '/image/';
  if (id === 'devformat') return '/devformat/';
  return null;
}

function LandingInformation({ slug }: { slug: keyof typeof toolLandingText }) {
  const content = toolLandingText[slug];
  return (
    <div className="flex flex-col gap-10 sm:gap-12">
      <section aria-labelledby={`${slug}-usage`}>
        <h2
          id={`${slug}-usage`}
          className="font-heading text-2xl font-semibold tracking-tight"
        >
          {toolLandingHeadings.usage}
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
          {toolLandingHeadings.faq}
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
