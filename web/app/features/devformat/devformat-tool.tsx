import { useEffect, useLayoutEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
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
  hashTabSearch,
  isDevformatTab,
  tabFromLocation,
  tabQuery,
} from './core/tab.ts';
import { JsonPanel } from './json-panel.tsx';
import { devformatText } from './text.ts';
import { TimestampPanel } from './timestamp-panel.tsx';
import { UrlPanel } from './url-panel.tsx';

export function DevformatTool({
  defaultTab = 'json',
}: {
  defaultTab?: DevformatTab;
} = {}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [tab, setTab] = useState<DevformatTab>(defaultTab);
  useLayoutEffect(() => {
    setTab(tabFromLocation(location.search, location.hash) ?? defaultTab);
    const nextSearch = hashTabSearch(location.search, location.hash);
    if (!nextSearch) return;
    navigate(
      {
        pathname: location.pathname,
        search: nextSearch,
        hash: '',
      },
      { replace: true, preventScrollReset: true },
    );
  }, [defaultTab, location.hash, location.pathname, location.search, navigate]);
  useEffect(() => {
    track('tool_opened', { tool: 'devformat' });
  }, []);

  function select(value: unknown) {
    if (typeof value !== 'string' || !isDevformatTab(value) || value === tab) {
      return;
    }
    setTab(value);
    navigate(
      {
        pathname: location.pathname,
        search: tabQuery(value),
        hash: '',
      },
      { replace: true, preventScrollReset: true },
    );
  }

  return (
    <Tabs value={tab} onValueChange={select} className="gap-6">
      <TabsList className="h-auto max-w-full flex-wrap">
        {devformatTabs.map((item) => (
          <TabsTrigger key={item} value={item} className="px-3">
            {devformatText.tabs[item]}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="json" keepMounted>
        <JsonPanel />
      </TabsContent>
      <TabsContent value="timestamp" keepMounted>
        <TimestampPanel active={tab === 'timestamp'} />
      </TabsContent>
      <TabsContent value="base64" keepMounted>
        <Base64Panel />
      </TabsContent>
      <TabsContent value="url" keepMounted>
        <UrlPanel />
      </TabsContent>
    </Tabs>
  );
}
