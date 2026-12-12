import type { ReactNode } from 'react';
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';
import { SiteFooter, SiteHeader } from '#/components/layout/index.ts';
import { PreloadNotice } from '#/features/client/index.ts';
import './app.css';

export const links = () => [
  { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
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
          <SiteHeader />
          <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-8">
            {children}
          </main>
          <SiteFooter />
        </div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <>
      <Outlet />
      <PreloadNotice />
    </>
  );
}
