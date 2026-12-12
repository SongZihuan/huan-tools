/** 自动模式：去掉符号后不超过 10 位视为秒，11 位及以上视为毫秒。 */
export type TimestampUnit = 'auto' | 'seconds' | 'milliseconds';

export const namedTimeZones = [
  'UTC',
  'Asia/Shanghai',
  'Asia/Bangkok',
  'America/New_York',
] as const;

export type NamedTimeZone = (typeof namedTimeZones)[number];

export type ZoneChoice = 'local' | NamedTimeZone;

export type ZonedParts = {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
  readonly second: number;
  readonly millisecond: number;
};

export type TimestampToDate =
  | {
      readonly ok: true;
      readonly iso: string;
      readonly readable: string;
    }
  | {
      readonly ok: false;
      readonly code: 'empty' | 'invalid-timestamp' | 'out-of-range';
    };

export type DateToTimestamp =
  | {
      readonly ok: true;
      readonly seconds: string;
      readonly milliseconds: string;
      readonly iso: string;
      readonly readable: string;
    }
  | { readonly ok: false; readonly code: 'invalid-date' | 'missing-local' };

const INTEGER = /^-?\d+$/;
const LOCAL_VALUE =
  /^([+-]?\d{4,})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;
const MAX_EPOCH_MS = 8_640_000_000_000_000n;

type WallTime = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

export function unixParts(epochMs: number): {
  seconds: string;
  milliseconds: string;
} {
  const ms = Math.trunc(epochMs);
  return {
    seconds: String(Math.trunc(ms / 1000)),
    milliseconds: String(ms),
  };
}

export function timestampToZoned(
  raw: string,
  unit: TimestampUnit,
  timeZone: string,
): TimestampToDate {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return { ok: false, code: 'empty' };
  if (!INTEGER.test(trimmed)) return { ok: false, code: 'invalid-timestamp' };
  const epoch = epochMs(trimmed, resolveUnit(trimmed, unit));
  if (epoch == null) return { ok: false, code: 'out-of-range' };
  return {
    ok: true,
    iso: isoOf(epoch, timeZone),
    readable: readableOf(epoch, timeZone),
  };
}

export function zonedToTimestamp(
  parts: ZonedParts,
  timeZone: string,
): DateToTimestamp {
  if (!validParts(parts)) return { ok: false, code: 'invalid-date' };
  const epoch = epochFromWall(parts, timeZone);
  if (epoch === 'missing-local') return { ok: false, code: 'missing-local' };
  if (epoch == null) return { ok: false, code: 'invalid-date' };
  return {
    ok: true,
    seconds: String(Math.floor(epoch / 1000)),
    milliseconds: String(epoch),
    iso: isoOf(epoch, timeZone),
    readable: readableOf(epoch, timeZone),
  };
}

export function partsFromLocalValue(value: string): ZonedParts | null {
  const match = LOCAL_VALUE.exec(value);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
    second: Number(match[6] ?? 0),
    millisecond: 0,
  };
}

function resolveUnit(
  trimmed: string,
  unit: TimestampUnit,
): 'seconds' | 'milliseconds' {
  if (unit !== 'auto') return unit;
  const digits = trimmed.startsWith('-') ? trimmed.length - 1 : trimmed.length;
  return digits >= 11 ? 'milliseconds' : 'seconds';
}

function epochMs(
  trimmed: string,
  unit: 'seconds' | 'milliseconds',
): number | null {
  const value = BigInt(trimmed);
  const epoch = unit === 'milliseconds' ? value : value * 1000n;
  if (epoch > MAX_EPOCH_MS || epoch < -MAX_EPOCH_MS) return null;
  return Number(epoch);
}

function epochFromWall(
  parts: ZonedParts,
  timeZone: string,
): number | 'missing-local' | null {
  const utcGuess = utcMillis(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
    parts.millisecond,
  );
  if (!Number.isFinite(utcGuess)) return null;
  const first = utcGuess - zoneOffsetMs(utcGuess, timeZone);
  const second = utcGuess - zoneOffsetMs(first, timeZone);
  const epoch = second === first ? first : second;
  if (!Number.isFinite(epoch)) return null;
  if (!sameWall(epoch, parts, timeZone)) return 'missing-local';
  return epoch;
}

function sameWall(
  epochMsValue: number,
  parts: ZonedParts,
  timeZone: string,
): boolean {
  const wall = wallClock(epochMsValue, timeZone);
  return (
    wall.year === parts.year &&
    wall.month === parts.month &&
    wall.day === parts.day &&
    wall.hour === parts.hour &&
    wall.minute === parts.minute &&
    wall.second === parts.second &&
    millisecondWithinSecond(epochMsValue) === parts.millisecond
  );
}

function isoOf(epochMsValue: number, timeZone: string): string {
  const wall = wallClock(epochMsValue, timeZone);
  const fraction = millisecondWithinSecond(epochMsValue);
  return `${datePart(wall)}T${timePart(wall)}.${pad(fraction, 3)}${offsetSuffix(zoneOffsetMs(epochMsValue, timeZone))}`;
}

function readableOf(epochMsValue: number, timeZone: string): string {
  const wall = wallClock(epochMsValue, timeZone);
  const fraction = millisecondWithinSecond(epochMsValue);
  const base = `${datePart(wall)} ${timePart(wall)}`;
  return fraction === 0 ? base : `${base}.${pad(fraction, 3)}`;
}

function datePart(wall: WallTime): string {
  return `${yearText(wall.year)}-${pad(wall.month)}-${pad(wall.day)}`;
}

function yearText(year: number): string {
  return pad(year, year < 0 ? 6 : 4);
}

function timePart(wall: WallTime): string {
  return `${pad(wall.hour)}:${pad(wall.minute)}:${pad(wall.second)}`;
}

function zoneOffsetMs(epochMsValue: number, timeZone: string): number {
  const wall = wallClock(epochMsValue, timeZone);
  const asUtc = utcMillis(
    wall.year,
    wall.month - 1,
    wall.day,
    wall.hour,
    wall.minute,
    wall.second,
    millisecondWithinSecond(epochMsValue),
  );
  return asUtc - epochMsValue;
}

function wallClock(epochMsValue: number, timeZone: string): WallTime {
  const map = partMap(epochMsValue, timeZone);
  const wall = {
    year: isoYear(map.get('era'), numberPart(map, 'year')),
    month: numberPart(map, 'month'),
    day: numberPart(map, 'day'),
    hour: numberPart(map, 'hour'),
    minute: numberPart(map, 'minute'),
    second: numberPart(map, 'second'),
  };
  if (wall.hour !== 24) return wall;
  const rolled = utcDate(wall.year, wall.month - 1, wall.day + 1);
  return {
    year: rolled.getUTCFullYear(),
    month: rolled.getUTCMonth() + 1,
    day: rolled.getUTCDate(),
    hour: 0,
    minute: wall.minute,
    second: wall.second,
  };
}

function isoYear(era: string | undefined, year: number): number {
  if (era === 'BC') return 1 - year;
  return year;
}

function utcDate(
  year: number,
  monthIndex: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
  millisecond = 0,
): Date {
  const date = new Date(0);
  date.setUTCFullYear(year, monthIndex, day);
  date.setUTCHours(hour, minute, second, millisecond);
  return date;
}

function utcMillis(
  year: number,
  monthIndex: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
  millisecond = 0,
): number {
  return utcDate(
    year,
    monthIndex,
    day,
    hour,
    minute,
    second,
    millisecond,
  ).getTime();
}

function partMap(epochMsValue: number, timeZone: string): Map<string, string> {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    era: 'short',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const map = new Map<string, string>();
  for (const part of dtf.formatToParts(new Date(epochMsValue))) {
    if (part.type !== 'literal') map.set(part.type, part.value);
  }
  return map;
}

function numberPart(map: Map<string, string>, key: string): number {
  return Number(map.get(key));
}

function millisecondWithinSecond(epochMsValue: number): number {
  const mod = epochMsValue % 1000;
  return mod < 0 ? mod + 1000 : mod;
}

function offsetSuffix(offsetMs: number): string {
  if (offsetMs === 0) return 'Z';
  const sign = offsetMs > 0 ? '+' : '-';
  const absolute = Math.abs(offsetMs);
  const hours = Math.floor(absolute / 3_600_000);
  const minutes = Math.floor((absolute % 3_600_000) / 60_000);
  const seconds = Math.floor((absolute % 60_000) / 1000);
  const clock = `${sign}${pad(hours)}:${pad(minutes)}`;
  return seconds === 0 ? clock : `${clock}:${pad(seconds)}`;
}

function pad(value: number, width = 2): string {
  const truncated = Math.trunc(value);
  const sign = truncated < 0 ? '-' : '';
  const digits = String(Math.abs(truncated));
  const body = digits.length >= width ? digits : digits.padStart(width, '0');
  return sign + body;
}

function validParts(parts: ZonedParts): boolean {
  if (!validCalendar(parts) || !validClock(parts)) return false;
  return sameUtcDay(parts);
}

function validCalendar(parts: ZonedParts): boolean {
  if (!Number.isInteger(parts.year) || !Number.isInteger(parts.month)) {
    return false;
  }
  return parts.month >= 1 && parts.month <= 12;
}

function validClock(parts: ZonedParts): boolean {
  if (!inRange(parts.hour, 0, 23)) return false;
  if (!inRange(parts.minute, 0, 59)) return false;
  if (!inRange(parts.second, 0, 59)) return false;
  return inRange(parts.millisecond, 0, 999);
}

function sameUtcDay(parts: ZonedParts): boolean {
  const probe = utcDate(parts.year, parts.month - 1, parts.day);
  return (
    probe.getUTCFullYear() === parts.year &&
    probe.getUTCMonth() === parts.month - 1 &&
    probe.getUTCDate() === parts.day
  );
}

function inRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}
