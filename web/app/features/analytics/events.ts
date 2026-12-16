/**
 * 业务事件的类型、脱敏和上报队列。
 * posthog-js 的运行时代码只由 loader.ts 动态加载，本文件不引用它的运行时。
 */
import type { PostHogConfig } from 'posthog-js/dist/module.slim.no-external.js';
import {
  isProductionAnalyticsHost,
  redactAnalyticsUrl,
} from '#/lib/analytics.ts';

/** 前端 api_host 是「站点源 + 这个前缀」，由 Worker 的 /hz/* 转发。 */
export const POSTHOG_PROXY_PATH = '/hz';

/** 控制台地址。采集请求不发往这里。 */
export const POSTHOG_UI_HOST = 'https://us.posthog.com';

/** SDK 就绪前最多暂存的事件数。超出时丢掉最早的。 */
export const ANALYTICS_QUEUE_LIMIT = 50;

const BLOCKED_KEYS = new Set([
  'content',
  'email',
  'file',
  'filename',
  'input',
  'keyword',
  'name',
  'q',
  'query',
  'result',
  'search',
  'text',
  'token',
  'url',
]);

export type ToolName = 'image' | 'devformat';

export type ProcessedAction =
  | 'compress'
  | 'convert'
  | 'favicon'
  | 'json'
  | 'timestamp'
  | 'base64'
  | 'url';

export type DownloadKind = 'single' | 'zip' | 'copy';

export type OutboundTarget = 'applaunch' | 'song_zh' | 'github' | 'x';

export type OutboundPlacement =
  | 'author_card'
  | 'discover'
  | 'footer'
  | 'header';

type OutboundEventProperties = {
  target: OutboundTarget;
  placement?: OutboundPlacement;
};

/** 事件名到属性的映射。属性里没有文件名、输入、搜索词或处理结果。 */
export type AnalyticsEventMap = {
  tool_opened: { tool: ToolName };
  tool_processed: { tool: ToolName; action: ProcessedAction };
  tool_downloaded: { tool: ToolName; kind: DownloadKind };
  outbound_clicked: OutboundEventProperties;
};

export type AnalyticsEventName = keyof AnalyticsEventMap;

export type CaptureClient = {
  capture: (
    event: string,
    properties: Record<string, unknown>,
    timestamp: Date,
  ) => void;
};

export type ProductAnalyticsDeps = {
  readonly token: string;
  readonly hostname: string;
  readonly load: () => Promise<CaptureClient>;
  readonly schedule: (run: () => void) => void;
  readonly now?: () => Date;
  readonly deliverOutbound?: (
    target: OutboundTarget,
    placement?: OutboundPlacement,
  ) => void;
};

export type ProductAnalytics = {
  readonly enabled: boolean;
  track: <K extends AnalyticsEventName>(
    name: K,
    props: AnalyticsEventMap[K],
  ) => void;
  start: () => void;
};

type Pending = {
  name: string;
  properties: Record<string, string | number | boolean>;
  at: Date;
};

export function isProductAnalyticsEnabled(
  hostname: string,
  token: string,
): boolean {
  return token.trim().length > 0 && isProductionAnalyticsHost(hostname);
}

/**
 * 只发手动调用的事件。关闭自动采集、页面浏览、离开、会话录屏、热图、
 * 死点击、异常、问卷、对话、产品导览和 web 实验。不请求 feature flag，
 * 也不从外部加载扩展。存储用 Cookie 加 localStorage，匿名访客不建人员档案。
 */
export function buildPosthogConfig(origin: string): Partial<PostHogConfig> {
  return {
    api_host: `${origin}${POSTHOG_PROXY_PATH}`,
    ui_host: POSTHOG_UI_HOST,
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    capture_dead_clicks: false,
    capture_heatmaps: false,
    capture_exceptions: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_conversations: true,
    disable_product_tours: true,
    disable_web_experiments: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    persistence: 'localStorage+cookie',
    person_profiles: 'identified_only',
    before_send(event) {
      if (!event?.properties) return event;
      return { ...event, properties: redactUrlProperties(event.properties) };
    },
  };
}

function deliverIfOutbound(
  name: AnalyticsEventName,
  props: object,
  client: CaptureClient | null,
  deliver:
    | ((target: OutboundTarget, placement?: OutboundPlacement) => void)
    | undefined,
): boolean {
  if (client || name !== 'outbound_clicked' || !deliver) return false;
  const outbound = outboundPropertiesOf(props);
  if (outbound) deliver(outbound.target, outbound.placement);
  return true;
}

function outboundPropertiesOf(props: object): OutboundEventProperties | null {
  if (!('target' in props)) return null;
  const target = props.target;
  if (
    target !== 'applaunch' &&
    target !== 'song_zh' &&
    target !== 'github' &&
    target !== 'x'
  ) {
    return null;
  }
  const outbound: OutboundEventProperties = { target };
  if ('placement' in props && isOutboundPlacement(props.placement)) {
    outbound.placement = props.placement;
  }
  return outbound;
}

function isOutboundPlacement(value: unknown): value is OutboundPlacement {
  return (
    value === 'author_card' ||
    value === 'discover' ||
    value === 'footer' ||
    value === 'header'
  );
}

function redactUrlProperties(
  properties: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(properties)) {
    if (typeof value !== 'string') {
      out[key] = value;
      continue;
    }
    const clean = redactAnalyticsUrl(value);
    if (clean !== undefined) out[key] = clean;
  }
  return out;
}

function plainValue(value: unknown): string | number | boolean | undefined {
  if (typeof value === 'string') {
    if (value.includes('://') || value.includes('@')) return undefined;
    return value;
  }
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'boolean') return value;
  return undefined;
}

/** 丢掉文件名、输入、搜索词、结果，以及带协议或 @ 的字符串。 */
export function sanitizeEventProperties(
  props: object,
): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(props)) {
    if (BLOCKED_KEYS.has(key.toLowerCase())) continue;
    const plain = plainValue(value);
    if (plain !== undefined) out[key] = plain;
  }
  return out;
}

export function createProductAnalytics(
  deps: ProductAnalyticsDeps,
): ProductAnalytics {
  const enabled = isProductAnalyticsEnabled(deps.hostname, deps.token);
  let client: CaptureClient | null = null;
  let started = false;
  let queue: Pending[] = [];

  const send = (event: Pending) => {
    try {
      client?.capture(event.name, event.properties, event.at);
    } catch {
      // 统计出错不能影响页面。
    }
  };

  const enqueue = (event: Pending) => {
    if (client) {
      send(event);
      return;
    }
    queue.push(event);
    if (queue.length > ANALYTICS_QUEUE_LIMIT) queue.shift();
  };

  const trackOutbound = (props: object) => {
    const outbound = outboundPropertiesOf(props);
    if (!outbound) return;
    if (
      deliverIfOutbound(
        'outbound_clicked',
        outbound,
        client,
        deps.deliverOutbound,
      )
    ) {
      return;
    }
    enqueue({
      name: 'outbound_clicked',
      properties: sanitizeEventProperties(outbound),
      at: (deps.now ?? (() => new Date()))(),
    });
  };

  return {
    enabled,
    track(name, props) {
      if (!enabled) return;
      try {
        if (name === 'outbound_clicked') {
          trackOutbound(props);
          return;
        }
        enqueue({
          name,
          properties: sanitizeEventProperties(props),
          at: (deps.now ?? (() => new Date()))(),
        });
      } catch {
        // 统计出错不能影响页面。
      }
    },
    start() {
      if (!enabled || started) return;
      try {
        deps.schedule(() => {
          deps
            .load()
            .then((loaded) => {
              client = loaded;
              const pending = queue;
              queue = [];
              for (const event of pending) send(event);
            })
            .catch(() => {
              queue = [];
            });
        });
        started = true;
      } catch {
        // 调度失败时不标记已启动，下次还能再试。
      }
    },
  };
}
