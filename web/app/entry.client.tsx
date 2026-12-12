import { StrictMode, startTransition } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { HydratedRouter } from 'react-router/dom';
import {
  afterSuccessfulLoad,
  applyPreloadFailure,
  clearPreloadPrompt,
  clearStalePreloadPrompt,
  initialPreloadMemory,
  markPreloadPrompt,
  PRELOAD_PROMPT_EVENT,
  PRELOAD_RETRY_KEY,
} from '#/features/client/index.ts';

clearPreloadPrompt();
clearStalePreloadPrompt(sessionStorage);

let memory = afterSuccessfulLoad({
  ...initialPreloadMemory(),
  retried: sessionStorage.getItem(PRELOAD_RETRY_KEY) === '1',
});

window.addEventListener('vite:preloadError', (event) => {
  const preload = event as Event & { payload?: { url?: string } };
  const next = applyPreloadFailure(memory, preload.payload?.url ?? '');
  memory = next;
  if (next.action === 'ignore') return;
  event.preventDefault();
  if (next.action === 'reload') {
    sessionStorage.setItem(PRELOAD_RETRY_KEY, '1');
    window.location.reload();
    return;
  }
  markPreloadPrompt();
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
