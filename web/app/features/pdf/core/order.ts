export function moveItem<T>(items: readonly T[], index: number, delta: -1 | 1) {
  const next = index + delta;
  const copy = [...items];
  if (next < 0 || next >= copy.length) return copy;
  const current = copy[index];
  const swap = copy[next];
  if (current === undefined || swap === undefined) return copy;
  copy[index] = swap;
  copy[next] = current;
  return copy;
}
