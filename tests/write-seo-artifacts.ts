import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { headersFile } from '../web/scripts/build/headers.ts';
import { llmsTxt } from '../web/scripts/build/llms.ts';
import { redirectsFile } from '../web/scripts/build/redirects.ts';
import { robotsTxt } from '../web/scripts/build/robots.ts';
import { sitemapXml } from '../web/scripts/build/sitemap.ts';

const dir = process.argv[2];
if (!dir) throw new Error('缺少输出目录');

writeFileSync(join(dir, '_headers'), headersFile());
writeFileSync(join(dir, 'llms.txt'), llmsTxt());
writeFileSync(join(dir, 'robots.txt'), robotsTxt());
writeFileSync(join(dir, 'sitemap.xml'), sitemapXml());
writeFileSync(join(dir, '_redirects'), redirectsFile());
