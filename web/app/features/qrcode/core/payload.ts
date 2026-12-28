export const qrKinds = ['url', 'text', 'wifi'] as const;

export type QrKind = (typeof qrKinds)[number];

export const wifiAuths = ['WPA', 'WEP', 'nopass'] as const;

export type WifiAuth = (typeof wifiAuths)[number];

export type WifiDraft = {
  readonly ssid: string;
  readonly password: string;
  readonly auth: WifiAuth;
  readonly hidden: boolean;
};

export type QrDraft =
  | { readonly kind: 'url'; readonly url: string }
  | { readonly kind: 'text'; readonly text: string }
  | ({ readonly kind: 'wifi' } & WifiDraft);

const HIERARCHICAL_URI = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//;
const COMM_SCHEME =
  /^(?:tel|sms|smsto|mms|mmsto|fax|callto|facetime-audio|facetime|skype|sips|sip):/i;
const SCHEME = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
const HOST_PORT =
  /^(?:\[([0-9A-Fa-f:.]+)\]|([A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.?)):(\d+)(?:[/?#]|$)/;
const MIN_PORT = 1;
const MAX_PORT = 65535;

/** 转义 Wi-Fi 二维码字段中的 \ ; , : " */
export function escapeWifiValue(value: string): string {
  return value.replace(/[\\;,:"]/g, (char) => `\\${char}`);
}

export function wifiPayload(draft: WifiDraft): string {
  const hidden = draft.hidden ? 'true' : 'false';
  const ssid = escapeWifiValue(draft.ssid);
  const password =
    draft.auth === 'nopass' ? '' : escapeWifiValue(draft.password);
  return `WIFI:T:${draft.auth};S:${ssid};P:${password};H:${hidden};;`;
}

export function urlPayload(raw: string): string {
  const value = raw.trim();
  if (value.length === 0) return '';
  if (HIERARCHICAL_URI.test(value)) return value;
  if (COMM_SCHEME.test(value)) return value;
  if (isBareHostPort(value)) return `https://${value}`;
  if (SCHEME.test(value)) return value;
  return `https://${value}`;
}

function isBareHostPort(value: string): boolean {
  const match = HOST_PORT.exec(value);
  if (!match) return false;
  if (match[1]) return true;
  const host = match[2] ?? '';
  if (host.includes('.') || host.toLowerCase() === 'localhost') return true;
  const port = Number(match[3]);
  return Number.isInteger(port) && port >= MIN_PORT && port <= MAX_PORT;
}

export function textPayload(raw: string): string {
  return raw.trim().length === 0 ? '' : raw;
}

export function buildPayload(draft: QrDraft): string {
  if (draft.kind === 'url') return urlPayload(draft.url);
  if (draft.kind === 'text') return textPayload(draft.text);
  if (draft.ssid.trim().length === 0) return '';
  return wifiPayload(draft);
}

export function isQrKind(value: string): value is QrKind {
  return (qrKinds as readonly string[]).includes(value);
}

export function isWifiAuth(value: string): value is WifiAuth {
  return (wifiAuths as readonly string[]).includes(value);
}
