// analytics：PostHog 页面浏览、离开与业务事件上报。
//
// 依赖输入：web/config.json 的 site.posthogKey，以及调用方给出的事件名和属性。
// 目标输出：在正式域名懒加载 PostHog 精简 SDK，并补发加载前暂存的事件。
// 任务边界：不弹 Cookie 条，不自动采集，不录屏，不上报文件名、输入文本、
// 搜索词或处理结果。非生产域名和空 token 静默跳过。任何异常都不影响页面。

import { scheduleIdle } from '#/lib/analytics.ts';
import config from '#config' with { type: 'json' };
import {
  type AnalyticsEventMap,
  type AnalyticsEventName,
  createProductAnalytics,
  type ProductAnalytics,
} from './events.ts';
import { bindOutboundClicks } from './outbound.ts';
import { deliverOutboundClick } from './outbound-beacon.ts';

let bound: ProductAnalytics | null = null;

function current(): ProductAnalytics {
  if (bound) return bound;
  const token = config.site.posthogKey ?? '';
  const hostname =
    typeof window === 'undefined' ? '' : window.location.hostname;
  const port = typeof window === 'undefined' ? '' : window.location.port;
  bound = createProductAnalytics({
    token,
    hostname,
    port,
    load: async () => {
      const { loadPosthogClient } = await import('./loader.ts');
      return loadPosthogClient(token, window.location.origin);
    },
    schedule(run) {
      scheduleIdle(window, run);
    },
    deliverOutbound(target, placement) {
      deliverOutboundClick(
        token,
        target,
        window.location.origin,
        navigator,
        undefined,
        undefined,
        placement,
      );
    },
  });
  return bound;
}

/** 页面加载后调用一次。重复调用不会再次加载 SDK。返回的函数卸下站外点击监听。 */
export function startProductAnalytics(): () => void {
  try {
    current().start();
  } catch {
    // 统计出错不能影响页面。
  }
  try {
    return bindOutboundClicks((target, placement) => {
      track('outbound_clicked', { target, placement });
    });
  } catch {
    return () => {};
  }
}

/** 记录页面浏览（$pageview）。路由未变化时不重复上报，SDK 未就绪时先排队。 */
export function trackPageview(pathname: string, search: string): void {
  if (typeof window === 'undefined') return;
  try {
    current().trackPageview(pathname, search, window.location.origin);
  } catch {
    // 统计出错不能影响页面。
  }
}

/** 记录一个业务事件。SDK 未就绪时先排队，就绪后按发生时刻补发。 */
export function track<K extends AnalyticsEventName>(
  name: K,
  props: AnalyticsEventMap[K],
): void {
  try {
    current().track(name, props);
  } catch {
    // 统计出错不能影响页面。
  }
}
