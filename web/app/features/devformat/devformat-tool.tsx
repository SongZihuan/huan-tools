import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '#/components/ui/tabs.tsx';
import { track } from '#/features/analytics/index.ts';
import { Base64Panel } from './base64-panel.tsx';
import {
  type DevformatTab,
  devformatTabs,
  isDevformatTab,
} from './core/tab.ts';
import { JsonPanel } from './json-panel.tsx';
import { devformatText } from './text.ts';
import { TimestampPanel } from './timestamp-panel.tsx';
import { UrlPanel } from './url-panel.tsx';

export function DevformatTool({
  tab = 'json',
  tabHref,
  onTabChange = () => {},
}: {
  tab?: DevformatTab;
  tabHref?: (tab: DevformatTab) => string;
  onTabChange?: (tab: DevformatTab) => void;
}) {
  const [visited, setVisited] = useState<readonly DevformatTab[]>(() => [tab]);
  const mounted = visited.includes(tab) ? visited : [...visited, tab];

  useEffect(() => {
    setVisited((prev) => (prev.includes(tab) ? prev : [...prev, tab]));
  }, [tab]);

  useEffect(() => {
    track('tool_opened', { tool: 'devformat' });
  }, []);

  function select(value: unknown) {
    if (typeof value !== 'string' || !isDevformatTab(value) || value === tab) {
      return;
    }
    onTabChange(value);
  }

  return (
    <Tabs
      value={tab}
      onValueChange={tabHref ? undefined : select}
      className="gap-6"
    >
      <TabsList className="h-auto max-w-full flex-wrap">
        {devformatTabs.map((item) => (
          <TabsTrigger
            key={item}
            value={item}
            nativeButton={tabHref ? false : undefined}
            className="px-3"
            render={
              tabHref ? (
                <Link to={tabHref(item)} preventScrollReset />
              ) : undefined
            }
          >
            {devformatText.tabs[item]}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="json" keepMounted={mounted.includes('json')}>
        <JsonPanel />
      </TabsContent>
      <TabsContent
        value="timestamp"
        keepMounted={mounted.includes('timestamp')}
      >
        <TimestampPanel active={tab === 'timestamp'} />
      </TabsContent>
      <TabsContent value="base64" keepMounted={mounted.includes('base64')}>
        <Base64Panel />
      </TabsContent>
      <TabsContent value="url" keepMounted={mounted.includes('url')}>
        <UrlPanel />
      </TabsContent>
    </Tabs>
  );
}
