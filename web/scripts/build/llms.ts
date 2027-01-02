import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { toolFeaturePages } from '../../app/features/tools/paths.ts';
import {
  canonicalUrl,
  publicPage,
  SITE_NAME,
} from '../../app/lib/site-meta.ts';
import { homeText } from '../../app/routes/home-text.ts';

function linkUrl(path: string, origin?: string): string {
  if (!origin) return canonicalUrl(path);
  return `${origin.replace(/\/$/, '')}${path.endsWith('/') ? path : `${path}/`}`;
}

/** llms.txt。页面与功能清单从单一功能页表自动派生。 */
export function llmsTxt(origin?: string): string {
  const privacy = publicPage('/privacy/');
  const terms = publicPage('/terms/');
  return [
    `# ${SITE_NAME}`,
    '',
    '免登录、不收费，全部在浏览器本地处理，文件不上传服务器。',
    '',
    '## 页面与工具',
    '',
    `- [首页](${linkUrl('/', origin)})：${homeText.title}。`,
    ...toolFeaturePages.map(
      (page) =>
        `- [${page.title}](${linkUrl(page.path, origin)})：${page.summary}`,
    ),
    `- [${privacy.heading}](${linkUrl(privacy.path, origin)})`,
    `- [${terms.heading}](${linkUrl(terms.path, origin)})`,
    '',
    '## 常见问题',
    '',
    ...homeText.faqs.map((item) => `- ${item.question}${item.answer}`),
    '',
  ].join('\n');
}

export function writeLlms(dir: string): void {
  writeFileSync(join(dir, 'llms.txt'), llmsTxt());
}
