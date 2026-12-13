import { useEffect } from 'react';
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
  onTabChange = () => {},
}: {
  tab?: DevformatTab;
  onTabChange?: (tab: DevformatTab) => void;
}) {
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
