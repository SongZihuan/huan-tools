import { type CleanAction, cleanText } from './core/clean.ts';

export type TextSnapshot = {
  readonly text: string;
  readonly previous: string | null;
};

export function createSnapshot(text: string): TextSnapshot {
  return { text, previous: null };
}

export function replaceText(text: string): TextSnapshot {
  return { text, previous: null };
}

export function applyClean(
  snapshot: TextSnapshot,
  action: CleanAction,
): TextSnapshot {
  return { text: cleanText(snapshot.text, action), previous: snapshot.text };
}

export function clearSnapshot(snapshot: TextSnapshot): TextSnapshot {
  return { text: '', previous: snapshot.text };
}

export function undoSnapshot(snapshot: TextSnapshot): TextSnapshot {
  if (snapshot.previous === null) return snapshot;
  return { text: snapshot.previous, previous: null };
}
