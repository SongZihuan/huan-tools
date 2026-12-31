import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import config from '../web/config.json' with { type: 'json' };

function shanghaiYearNow(): string {
  const year = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
  })
    .formatToParts(new Date())
    .find((part) => part.type === 'year')?.value;
  if (!year) throw new Error('无法读取 Asia/Shanghai 年份');
  return year;
}

test('预渲染首页页脚版权含 Asia/Shanghai 当年与 config.json 的持有者', () => {
  const html = readFileSync('web/build/client/index.html', 'utf8');

  expect(html).toContain(`© ${shanghaiYearNow()} ${config.site.copyright}`);
});
