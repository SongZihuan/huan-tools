import { type ReactNode, useEffect } from 'react';
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
} from 'react-router';
import { SiteFooter, SiteHeader } from '#/components/layout/index.ts';
import {
  startProductAnalytics,
  trackPageview,
} from '#/features/analytics/index.ts';
import { ApiOutdatedNotice, PreloadNotice } from '#/features/client/index.ts';
import { HeaderActions } from '#/features/header/index.ts';
import { scheduleGoogleAnalytics } from '#/lib/analytics.ts';
import config from '#config' with { type: 'json' };
import './app.css';

export const links = () => [
  { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
  {
    rel: 'icon',
    href: '/icon-512.png',
    type: 'image/png',
    sizes: '512x512',
  },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light" />
        <Meta />
        <Links />
      </head>
      <body className="bg-background text-foreground min-h-svh antialiased">
        <div className="flex min-h-svh flex-col">
          <SiteHeader actions={<HeaderActions />} />
          <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-16 sm:pb-24">
            {children}
          </main>
          <SiteFooter />
        </div>
        <ApiOutdatedNotice />
        <PreloadNotice />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

function PageviewTracker() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    trackPageview(pathname, search);
  }, [pathname, search]);
  return null;
}

export default function App() {
  useEffect(() => {
    const stopAnalytics = scheduleGoogleAnalytics(config.site.gaMeasurementId);
    const stopProduct = startProductAnalytics();
    return () => {
      stopAnalytics();
      stopProduct();
    };
  }, []);
  return (
    <>
      <PageviewTracker />
      <Outlet />
    </>
  );
}
