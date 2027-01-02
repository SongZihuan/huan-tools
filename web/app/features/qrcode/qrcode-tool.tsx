import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '#/components/ui/button.tsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog.tsx';
import { Field, FieldGroup, FieldLabel } from '#/components/ui/field.tsx';
import { Input } from '#/components/ui/input.tsx';
import { Switch } from '#/components/ui/switch.tsx';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '#/components/ui/tabs.tsx';
import { ToggleGroup, ToggleGroupItem } from '#/components/ui/toggle-group.tsx';
import { track } from '#/features/analytics/index.ts';
import { releaseSavedFiles, saveFile } from '#/lib/save-file.ts';
import {
  DEFAULT_BACKGROUND,
  DEFAULT_FOREGROUND,
  qrColor,
} from './core/color.ts';
import { encodeQr } from './core/encode.ts';
import { type QrExportKind, qrFileName, qrMime } from './core/filename.ts';
import { isCurrentLogoRequest, logoFileError } from './core/logo.ts';
import {
  buildPayload,
  isQrKind,
  isWifiAuth,
  type QrDraft,
  type QrKind,
  qrKinds,
  type WifiAuth,
  wifiAuths,
} from './core/payload.ts';
import { renderQrSvg } from './core/svg.ts';
import { type QrLogo, readLogo, renderQrPng } from './render.ts';
import { qrcodeText } from './text.ts';

type Preview = {
  readonly key: string;
  readonly svg: string;
  readonly png: Blob | null;
  readonly svgBlob: Blob;
};

export function QrcodeTool({
  kind: initialKind = 'url',
  routePath = '',
  kindHref,
}: {
  kind?: QrKind;
  routePath?: string;
  kindHref?: (kind: QrKind) => string;
}) {
  const [kind, setKind] = useState<QrKind>(initialKind);
  const routePathRef = useRef(routePath);
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');
  const [auth, setAuth] = useState<WifiAuth>('WPA');
  const [hidden, setHidden] = useState(false);
  const [foreground, setForeground] = useState(DEFAULT_FOREGROUND);
  const [background, setBackground] = useState(DEFAULT_BACKGROUND);
  const [logo, setLogo] = useState<QrLogo | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const processed = useRef('');
  const logoRef = useRef(logo);
  const logoSeq = useRef(0);
  logoRef.current = logo;
  const previewKey = currentPreviewKey(
    kind,
    url,
    text,
    ssid,
    password,
    auth,
    hidden,
    foreground,
    background,
    logo,
  );
  const livePreview = preview?.key === previewKey ? preview : null;

  useEffect(() => {
    if (routePathRef.current === routePath) return;
    routePathRef.current = routePath;
    setKind(initialKind);
  }, [initialKind, routePath]);

  useEffect(() => {
    track('tool_opened', { tool: 'qrcode' });
    return () => {
      releaseSavedFiles();
      logoRef.current?.bitmap.close();
    };
  }, []);

  useEffect(() => {
    const draft = currentDraft(kind, url, text, ssid, password, auth, hidden);
    const payload = buildPayload(draft);
    if (payload.length === 0) {
      setPreview(null);
      return;
    }
    let cancelled = false;
    const fg = qrColor(foreground, DEFAULT_FOREGROUND);
    const bg = qrColor(background, DEFAULT_BACKGROUND);
    setPreview(null);
    try {
      const matrix = encodeQr(payload, logo !== null);
      const svg = renderQrSvg(matrix, fg, bg, logo ?? undefined);
      const svgBlob = new Blob([svg], { type: qrMime('svg') });
      setPreview({ key: previewKey, svg, png: null, svgBlob });
      const stamp = `${kind}:${payload.length}:${logo ? '1' : '0'}`;
      if (processed.current !== stamp) {
        processed.current = stamp;
        track('tool_processed', { tool: 'qrcode', action: 'qrcode' });
      }
      void renderQrPng(matrix, fg, bg, logo ?? undefined)
        .then((png) => {
          if (cancelled) return;
          setPreview({ key: previewKey, svg, png, svgBlob });
        })
        .catch(() => {
          if (cancelled) return;
          setError(qrcodeText.errors.encode);
        });
    } catch {
      setPreview(null);
      setError(qrcodeText.errors.payload);
    }
    return () => {
      cancelled = true;
    };
  }, [
    kind,
    url,
    text,
    ssid,
    password,
    auth,
    hidden,
    foreground,
    background,
    logo,
    previewKey,
  ]);

  async function onLogo(file: File | undefined) {
    if (!file) return;
    const code = logoFileError(file);
    if (code) {
      setError(qrcodeText.errors[code]);
      return;
    }
    const seq = nextLogoSeq(logoSeq);
    await applyLogoFile(file, seq, logoSeq, setLogo, setError);
  }

  function clearLogo() {
    logoSeq.current += 1;
    setLogo((prev) => {
      prev?.bitmap.close();
      return null;
    });
  }

  async function download(kindName: QrExportKind) {
    if (!livePreview) {
      setError(qrcodeText.errors.empty);
      return;
    }
    try {
      const blob = exportBlob(livePreview, kindName);
      if (!blob) {
        setError(qrcodeText.errors.encode);
        return;
      }
      const saved = await saveFile(blob, qrFileName(kindName));
      if (saved) {
        track('tool_downloaded', { tool: 'qrcode', kind: 'single' });
      }
    } catch {
      setError(qrcodeText.errors.encode);
    }
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
      <PreviewPane preview={livePreview} />
      <FieldGroup className="gap-6">
        <KindTabs
          kind={kind}
          kindHref={kindHref}
          url={url}
          text={text}
          ssid={ssid}
          password={password}
          auth={auth}
          hidden={hidden}
          onKind={setKind}
          onUrl={setUrl}
          onText={setText}
          onSsid={setSsid}
          onPassword={setPassword}
          onAuth={setAuth}
          onHidden={setHidden}
        />
        <ColorField
          id="qr-foreground"
          label={qrcodeText.foreground}
          value={foreground}
          onChange={setForeground}
        />
        <ColorField
          id="qr-background"
          label={qrcodeText.background}
          value={background}
          onChange={setBackground}
        />
        <LogoField logo={logo} onLogo={onLogo} onClear={clearLogo} />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={!livePreview?.png}
            onClick={() => void download('png')}
          >
            {qrcodeText.downloadPng}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!livePreview}
            onClick={() => void download('svg')}
          >
            {qrcodeText.downloadSvg}
          </Button>
        </div>
      </FieldGroup>
      <ErrorDialog message={error} onClose={() => setError(null)} />
    </div>
  );
}

function nextLogoSeq(logoSeq: { current: number }): number {
  const seq = logoSeq.current + 1;
  logoSeq.current = seq;
  return seq;
}

async function applyLogoFile(
  file: File,
  seq: number,
  logoSeq: { current: number },
  setLogo: (update: (prev: QrLogo | null) => QrLogo | null) => void,
  setError: (message: string) => void,
): Promise<void> {
  try {
    const next = await readLogo(file);
    if (!isCurrentLogoRequest(seq, logoSeq.current)) {
      next.bitmap.close();
      return;
    }
    setLogo((prev) => {
      prev?.bitmap.close();
      return next;
    });
  } catch {
    if (isCurrentLogoRequest(seq, logoSeq.current)) {
      setError(qrcodeText.errors.damaged);
    }
  }
}

function exportBlob(preview: Preview, kindName: QrExportKind): Blob | null {
  if (kindName === 'svg') return preview.svgBlob;
  return preview.png;
}

function currentPreviewKey(
  kind: QrKind,
  url: string,
  text: string,
  ssid: string,
  password: string,
  auth: WifiAuth,
  hidden: boolean,
  foreground: string,
  background: string,
  logo: QrLogo | null,
): string {
  return [
    kind,
    url,
    text,
    ssid,
    password,
    auth,
    hidden ? '1' : '0',
    foreground,
    background,
    logo?.href ?? '',
  ].join('\0');
}

function currentDraft(
  kind: QrKind,
  url: string,
  text: string,
  ssid: string,
  password: string,
  auth: WifiAuth,
  hidden: boolean,
): QrDraft {
  if (kind === 'url') return { kind, url };
  if (kind === 'text') return { kind, text };
  return { kind, ssid, password, auth, hidden };
}

function PreviewPane({ preview }: { preview: Preview | null }) {
  return (
    <div className="bg-muted/40 flex min-h-72 items-center justify-center rounded-2xl p-6">
      {preview ? (
        <img
          src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(preview.svg)}`}
          alt={qrcodeText.preview}
          className="size-64 max-w-full"
        />
      ) : (
        <p className="text-muted-foreground text-base">
          {qrcodeText.previewEmpty}
        </p>
      )}
    </div>
  );
}

function KindTabs({
  kind,
  kindHref,
  url,
  text,
  ssid,
  password,
  auth,
  hidden,
  onKind,
  onUrl,
  onText,
  onSsid,
  onPassword,
  onAuth,
  onHidden,
}: {
  kind: QrKind;
  kindHref?: (kind: QrKind) => string;
  url: string;
  text: string;
  ssid: string;
  password: string;
  auth: WifiAuth;
  hidden: boolean;
  onKind: (kind: QrKind) => void;
  onUrl: (value: string) => void;
  onText: (value: string) => void;
  onSsid: (value: string) => void;
  onPassword: (value: string) => void;
  onAuth: (value: WifiAuth) => void;
  onHidden: (value: boolean) => void;
}) {
  return (
    <Tabs
      value={kind}
      onValueChange={
        kindHref
          ? undefined
          : (value) => {
              if (typeof value === 'string' && isQrKind(value)) onKind(value);
            }
      }
      className="gap-4"
    >
      <Field>
        <FieldLabel>{qrcodeText.kindLabel}</FieldLabel>
        <TabsList className="h-auto max-w-full flex-wrap">
          {qrKinds.map((item) => (
            <TabsTrigger
              key={item}
              value={item}
              nativeButton={kindHref ? false : undefined}
              className="px-3"
              render={
                kindHref ? (
                  <Link to={kindHref(item)} preventScrollReset />
                ) : undefined
              }
            >
              {qrcodeText.kinds[item]}
            </TabsTrigger>
          ))}
        </TabsList>
      </Field>
      <TabsContent value="url">
        <Field>
          <FieldLabel htmlFor="qr-url">{qrcodeText.urlLabel}</FieldLabel>
          <Input
            id="qr-url"
            value={url}
            placeholder={qrcodeText.urlPlaceholder}
            autoCapitalize="off"
            autoCorrect="off"
            onChange={(event) => onUrl(event.currentTarget.value)}
          />
        </Field>
      </TabsContent>
      <TabsContent value="text">
        <Field>
          <FieldLabel htmlFor="qr-text">{qrcodeText.textLabel}</FieldLabel>
          <textarea
            id="qr-text"
            className="border-border bg-input/50 min-h-32 w-full resize-y rounded-2xl border px-2.5 py-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
            value={text}
            onChange={(event) => onText(event.currentTarget.value)}
          />
        </Field>
      </TabsContent>
      <TabsContent value="wifi">
        <WifiFields
          ssid={ssid}
          password={password}
          auth={auth}
          hidden={hidden}
          onSsid={onSsid}
          onPassword={onPassword}
          onAuth={onAuth}
          onHidden={onHidden}
        />
      </TabsContent>
    </Tabs>
  );
}

function WifiFields({
  ssid,
  password,
  auth,
  hidden,
  onSsid,
  onPassword,
  onAuth,
  onHidden,
}: {
  ssid: string;
  password: string;
  auth: WifiAuth;
  hidden: boolean;
  onSsid: (value: string) => void;
  onPassword: (value: string) => void;
  onAuth: (value: WifiAuth) => void;
  onHidden: (value: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <Field>
        <FieldLabel htmlFor="qr-ssid">{qrcodeText.wifiSsid}</FieldLabel>
        <Input
          id="qr-ssid"
          value={ssid}
          autoCapitalize="off"
          autoCorrect="off"
          onChange={(event) => onSsid(event.currentTarget.value)}
        />
      </Field>
      <Field>
        <FieldLabel>{qrcodeText.wifiAuth}</FieldLabel>
        <ToggleGroup
          aria-label={qrcodeText.wifiAuth}
          value={[auth]}
          onValueChange={(group) => {
            const next = group[0];
            if (typeof next === 'string' && isWifiAuth(next)) onAuth(next);
          }}
        >
          {wifiAuths.map((item) => (
            <ToggleGroupItem key={item} value={item}>
              {qrcodeText.auth[item]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>
      {auth === 'nopass' ? null : (
        <Field>
          <FieldLabel htmlFor="qr-password">
            {qrcodeText.wifiPassword}
          </FieldLabel>
          <Input
            id="qr-password"
            type="password"
            value={password}
            autoCapitalize="off"
            autoCorrect="off"
            onChange={(event) => onPassword(event.currentTarget.value)}
          />
        </Field>
      )}
      <Field orientation="horizontal">
        <Switch id="qr-hidden" checked={hidden} onCheckedChange={onHidden} />
        <FieldLabel htmlFor="qr-hidden">{qrcodeText.wifiHidden}</FieldLabel>
      </Field>
    </div>
  );
}

function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field orientation="horizontal">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        type="color"
        value={qrColor(
          value,
          id === 'qr-background' ? DEFAULT_BACKGROUND : DEFAULT_FOREGROUND,
        )}
        className="h-10 w-16 cursor-pointer p-1"
        onChange={(event) => onChange(event.currentTarget.value)}
      />
    </Field>
  );
}

function LogoField({
  logo,
  onLogo,
  onClear,
}: {
  logo: QrLogo | null;
  onLogo: (file: File | undefined) => void;
  onClear: () => void;
}) {
  return (
    <Field>
      <FieldLabel htmlFor="qr-logo">{qrcodeText.logo}</FieldLabel>
      <Input
        id="qr-logo"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="text-base"
        onChange={(event) => {
          onLogo(event.currentTarget.files?.[0]);
          event.currentTarget.value = '';
        }}
      />
      {logo ? (
        <Button type="button" variant="outline" onClick={onClear}>
          {qrcodeText.clearLogo}
        </Button>
      ) : null}
    </Field>
  );
}

function ErrorDialog({
  message,
  onClose,
}: {
  message: string | null;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={message !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{qrcodeText.errorTitle}</DialogTitle>
          <DialogDescription>{message}</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
