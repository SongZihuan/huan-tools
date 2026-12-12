import { StrictMode, startTransition } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { HydratedRouter } from 'react-router/dom';
import {
  PRELOAD_PROMPT_EVENT,
  PRELOAD_PROMPT_KEY,
  PRELOAD_RETRY_KEY,
  preloadAction,
} from '#/features/client/index.ts';

sessionStorage.removeItem(PRELOAD_PROMPT_KEY);

window.addEventListener('vite:preloadError', (event) => {
  const preload = event as Event & { payload?: { url?: string } };
  const action = preloadAction({
    url: preload.payload?.url ?? '',
    alreadyRetried: sessionStorage.getItem(PRELOAD_RETRY_KEY) === '1',
  });
  if (action === 'ignore') return;
  event.preventDefault();
  if (action === 'reload') {
    sessionStorage.setItem(PRELOAD_RETRY_KEY, '1');
    window.location.reload();
    return;
  }
  sessionStorage.setItem(PRELOAD_PROMPT_KEY, '1');
  window.dispatchEvent(new Event(PRELOAD_PROMPT_EVENT));
});

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <HydratedRouter />
    </StrictMode>,
  );
});
