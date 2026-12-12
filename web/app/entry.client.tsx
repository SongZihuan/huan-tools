import { StrictMode, startTransition } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { HydratedRouter } from 'react-router/dom';
import { shouldReloadPreloadError } from '#/features/client/index.ts';

const RETRY_KEY = 'huan-tools-preload-retry';

window.addEventListener('vite:preloadError', (event) => {
  const preload = event as Event & { payload?: { url?: string } };
  const url = preload.payload?.url ?? '';
  const alreadyRetried = sessionStorage.getItem(RETRY_KEY) === '1';
  if (!shouldReloadPreloadError({ url, alreadyRetried })) return;
  event.preventDefault();
  sessionStorage.setItem(RETRY_KEY, '1');
  window.location.reload();
});

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <HydratedRouter />
    </StrictMode>,
  );
});
