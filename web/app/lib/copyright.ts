/**
 * 依赖输入：web/config.json 的 site.copyright；构建时刻。Vite 打包的预渲染和浏览器代码读
 *   vite.config.ts 用 define 注入的 __COPYRIGHT_YEAR__。同一次构建只取一次，
 *   预渲染 HTML 与客户端水合拿到同一年份。
 * 目标输出：页脚版权文案，形如「© 当年 持有者」。
 * 任务边界：按 Asia/Shanghai 取年并拼接。不渲染界面。
 */
import config from '../../config.json' with { type: 'json' };

declare const __COPYRIGHT_YEAR__: number | undefined;

export const COPYRIGHT_TIME_ZONE = 'Asia/Shanghai';

/** 给定时刻在 Asia/Shanghai 的公历年份。 */
export function copyrightYearAt(at: Date): number {
  const year = new Intl.DateTimeFormat('en-US', {
    timeZone: COPYRIGHT_TIME_ZONE,
    year: 'numeric',
  })
    .formatToParts(at)
    .find((part) => part.type === 'year')?.value;
  if (!year) {
    throw new Error('无法读取 Asia/Shanghai 年份');
  }
  return Number(year);
}

export function formatCopyright(year: number, holder: string): string {
  return `© ${year} ${holder}`;
}

function resolvedCopyrightYear(): number {
  if (typeof __COPYRIGHT_YEAR__ === 'number') return __COPYRIGHT_YEAR__;
  return copyrightYearAt(new Date());
}

/** 构建期写入的版权年份。 */
export const copyrightYear: number = resolvedCopyrightYear();

/** 页脚展示的完整版权文案。 */
export const siteCopyright: string = formatCopyright(
  copyrightYear,
  config.site.copyright,
);
