import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '#/components/ui/tabs.tsx';
import { PdfSplitTool } from './pdf-split.tsx';
import { PdfTool } from './pdf-tool.tsx';
import { pdfText } from './text.ts';

export type PdfMode = 'merge' | 'split';

export function PdfWorkbench({
  mode = 'merge',
  modeHref,
}: {
  mode?: PdfMode;
  modeHref?: (mode: PdfMode) => string;
}) {
  const tabs = [
    ['merge', pdfText.merge],
    ['split', pdfText.split],
  ] as const;
  const [visited, setVisited] = useState<readonly PdfMode[]>(() => [mode]);
  const mounted = visited.includes(mode) ? visited : [...visited, mode];

  useEffect(() => {
    setVisited((prev) => (prev.includes(mode) ? prev : [...prev, mode]));
  }, [mode]);

  return (
    <Tabs value={mode} className="gap-6">
      <TabsList>
        {tabs.map(([value, label]) => (
          <TabsTrigger
            key={value}
            value={value}
            nativeButton={modeHref ? false : undefined}
            render={
              modeHref ? (
                <Link to={modeHref(value)} preventScrollReset />
              ) : undefined
            }
          >
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="merge" keepMounted={mounted.includes('merge')}>
        <PdfTool />
      </TabsContent>
      <TabsContent value="split" keepMounted={mounted.includes('split')}>
        <PdfSplitTool />
      </TabsContent>
    </Tabs>
  );
}
