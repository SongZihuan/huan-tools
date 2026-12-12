const KIB = 1024;
const MIB = 1024 * 1024;

export type Savings = {
  readonly percent: number;
  readonly larger: boolean;
};

export function formatBytes(bytes: number): string {
  const safe = Number.isFinite(bytes) ? Math.max(0, Math.round(bytes)) : 0;
  if (safe < KIB) return `${safe} B`;
  if (safe < MIB) return `${trimOneDecimal(safe / KIB)} KB`;
  return `${trimOneDecimal(safe / MIB)} MB`;
}

export function savingsOf(before: number, after: number): Savings {
  if (!Number.isFinite(before) || before <= 0) {
    return { percent: 0, larger: false };
  }
  if (!Number.isFinite(after) || after < 0) {
    return { percent: 0, larger: false };
  }
  const percent = Math.round((1 - after / before) * 100);
  return { percent, larger: after > before };
}

function trimOneDecimal(value: number): string {
  const fixed = value.toFixed(1);
  return fixed.endsWith('.0') ? fixed.slice(0, -2) : fixed;
}
