import { Accordion } from '@base-ui/react/accordion';
import { ChevronDown, Search } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { ToolLinkCard } from '#/components/layout/index.ts';
import { Input } from '#/components/ui/input.tsx';
import {
  onlyFavorites,
  SaveToolButton,
  savedListGap,
  useFavoriteIds,
  useSavedFilterActive,
} from '#/features/header/index.ts';
import { toolPath, toolsMatching } from '#/features/tools/index.ts';
import { homePublicPage, pageMeta } from '#/lib/site-meta.ts';
import { homeText } from './text.ts';

export function meta() {
  return pageMeta(homePublicPage());
}

export default function Home() {
  const [query, setQuery] = useState('');
  const [params] = useSearchParams();
  const favoriteIds = useFavoriteIds();
  const savedOnly = useSavedFilterActive(params.toString());
  const matched = toolsMatching(query);
  const shown = onlyFavorites(matched, favoriteIds, savedOnly);
  return (
    <div className="flex flex-col pt-14 sm:pt-20 space-y-16 sm:space-y-24">
      <section className="flex flex-col items-center gap-8 text-center sm:gap-10">
        <h1 className="font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
          {homeText.title}
        </h1>
        <div className="relative w-full max-w-lg">
          <Search
            aria-hidden
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
          />
          <Input
            type="search"
            value={query}
            placeholder={homeText.searchPlaceholder}
            aria-label={homeText.searchLabel}
            className="h-12 rounded-2xl border-border bg-background pr-3 pl-10"
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
        </div>
      </section>
      {shown.length > 0 ? (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((tool) => (
            <li key={tool.id}>
              <ToolLinkCard
                href={toolPath(tool)}
                title={tool.title}
                description={tool.description}
                icon={tool.icon}
                action={<SaveToolButton id={tool.id} title={tool.title} />}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground text-center text-base">
          {emptyListCopy(matched.length, favoriteIds.length)}
        </p>
      )}
      <FaqSection />
    </div>
  );
}

function emptyListCopy(matchedCount: number, favoriteCount: number): string {
  const gap = savedListGap({ matchedCount, favoriteCount });
  if (gap === 'search') return homeText.searchEmpty;
  if (gap === 'none') return homeText.savedEmpty;
  return homeText.savedMiss;
}

function FaqSection() {
  return (
    <section aria-labelledby="home-faq" className="flex w-full flex-col gap-10">
      <h2
        id="home-faq"
        className="font-heading text-center text-2xl font-semibold tracking-tight sm:text-3xl"
      >
        {homeText.faqHeading}
      </h2>
      <Accordion.Root
        multiple={false}
        defaultValue={[]}
        hiddenUntilFound
        className="divide-border border-border flex flex-col divide-y border-y"
      >
        {homeText.faqs.map((item) => (
          <Accordion.Item key={item.question} value={item.question}>
            <Accordion.Header className="m-0">
              <Accordion.Trigger className="group flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-base font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/30 sm:text-lg">
                <span>{item.question}</span>
                <ChevronDown
                  aria-hidden
                  className="text-muted-foreground size-5 shrink-0 transition-transform duration-200 group-data-[panel-open]:rotate-180"
                />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Panel className="h-(--accordion-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0">
              <p className="text-muted-foreground pb-6 text-base leading-7">
                {item.answer}
              </p>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion.Root>
      <script type="application/ld+json">{faqJsonLd()}</script>
    </section>
  );
}

function faqJsonLd(): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: homeText.faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  });
}
