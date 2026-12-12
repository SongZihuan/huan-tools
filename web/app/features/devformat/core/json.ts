export type JsonIndent = 'space2' | 'space4' | 'tab' | 'minify';

export type JsonFormatOptions = {
  readonly indent: JsonIndent;
  readonly sortKeys: boolean;
};

export type JsonErrorCode =
  | 'truncated'
  | 'value'
  | 'quote'
  | 'colon'
  | 'object-comma'
  | 'array-comma'
  | 'trailing'
  | 'string'
  | 'escape'
  | 'unicode'
  | 'control'
  | 'number'
  | 'literal'
  | 'extra';

export type JsonFailure = {
  readonly ok: false;
  readonly line: number;
  readonly column: number;
  readonly code: JsonErrorCode;
};

export type JsonOutcome =
  | { readonly ok: true; readonly text: string }
  | JsonFailure;

const MAX_JSON_DEPTH = 200;
const LITERALS = ['true', 'false', 'null'] as const;

type Scan = {
  text: string;
  index: number;
  line: number;
  column: number;
};

type Step = { readonly kind: 'done' } | { readonly kind: 'more' } | JsonFailure;

export function formatJson(
  input: string,
  options: JsonFormatOptions,
): JsonOutcome {
  if (input.trim() === '') return { ok: true, text: '' };
  try {
    const value: unknown = JSON.parse(input);
    const normalized = options.sortKeys ? sortJson(value) : value;
    const text = JSON.stringify(normalized, null, indentSpace(options.indent));
    if (typeof text !== 'string') return valueFailure();
    return { ok: true, text };
  } catch {
    return locateJsonError(input) ?? valueFailure();
  }
}

function valueFailure(): JsonFailure {
  return { ok: false, line: 1, column: 1, code: 'value' };
}

function indentSpace(indent: JsonIndent): number | string | undefined {
  if (indent === 'space2') return 2;
  if (indent === 'space4') return 4;
  if (indent === 'tab') return '\t';
  return undefined;
}

function sortJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => sortJson(item));
  if (value === null || typeof value !== 'object') return value;
  const source = value as Record<string, unknown>;
  const sorted: Record<string, unknown> = {};
  for (const key of Object.keys(source).sort()) {
    sorted[key] = sortJson(source[key]);
  }
  return sorted;
}

function locateJsonError(input: string): JsonFailure | null {
  const scan: Scan = { text: input, index: 0, line: 1, column: 1 };
  const value = parseValue(scan, 0);
  if (value) return value;
  skipSpace(scan);
  if (scan.index < scan.text.length) return failure(scan, 'extra');
  return null;
}

function parseValue(scan: Scan, depth: number): JsonFailure | null {
  if (depth > MAX_JSON_DEPTH) return failure(scan, 'value');
  skipSpace(scan);
  const char = peek(scan);
  if (char === '{') return parseObject(scan, depth + 1);
  if (char === '[') return parseArray(scan, depth + 1);
  if (char === '"') return parseString(scan);
  if (char === '-' || isDigit(char)) return parseNumber(scan);
  if (char === 't' || char === 'f' || char === 'n') return parseLiteral(scan);
  if (char === '') return failure(scan, 'truncated');
  return failure(scan, 'value');
}

function parseObject(scan: Scan, depth: number): JsonFailure | null {
  advance(scan);
  skipSpace(scan);
  if (peek(scan) === '}') {
    advance(scan);
    return null;
  }
  return parseMembers(scan, depth, '}', parseProperty);
}

function parseArray(scan: Scan, depth: number): JsonFailure | null {
  advance(scan);
  skipSpace(scan);
  if (peek(scan) === ']') {
    advance(scan);
    return null;
  }
  return parseMembers(scan, depth, ']', (current, memberDepth) =>
    parseValue(current, memberDepth),
  );
}

function parseMembers(
  scan: Scan,
  depth: number,
  closing: '}' | ']',
  parseMember: (scan: Scan, depth: number) => JsonFailure | null,
): JsonFailure | null {
  for (;;) {
    const member = parseMember(scan, depth);
    if (member) return member;
    const step = separatorAt(scan, closing);
    if ('ok' in step) return step;
    if (step.kind === 'done') return null;
  }
}

function parseProperty(scan: Scan, depth: number): JsonFailure | null {
  skipSpace(scan);
  if (peek(scan) !== '"') {
    return failure(scan, peek(scan) === '' ? 'truncated' : 'quote');
  }
  const key = parseString(scan);
  if (key) return key;
  skipSpace(scan);
  if (peek(scan) !== ':') {
    return failure(scan, peek(scan) === '' ? 'truncated' : 'colon');
  }
  advance(scan);
  return parseValue(scan, depth);
}

function separatorAt(scan: Scan, closing: '}' | ']'): Step {
  skipSpace(scan);
  const char = peek(scan);
  if (char === closing) {
    advance(scan);
    return { kind: 'done' };
  }
  if (char !== ',') return failure(scan, commaCode(char, closing));
  const line = scan.line;
  const column = scan.column;
  advance(scan);
  skipSpace(scan);
  if (peek(scan) === closing) {
    return { ok: false, line, column, code: 'trailing' };
  }
  return { kind: 'more' };
}

function commaCode(char: string, closing: '}' | ']'): JsonErrorCode {
  if (char === '') return 'truncated';
  return closing === '}' ? 'object-comma' : 'array-comma';
}

function parseString(scan: Scan): JsonFailure | null {
  advance(scan);
  for (;;) {
    const problem = nextStringChar(scan);
    if (problem === 'end') return null;
    if (problem) return problem;
  }
}

function nextStringChar(scan: Scan): JsonFailure | 'end' | null {
  const char = peek(scan);
  if (char === '') return failure(scan, 'string');
  if (char === '"') {
    advance(scan);
    return 'end';
  }
  if (char === '\\') return parseEscape(scan);
  if (char.charCodeAt(0) < 0x20) return failure(scan, 'control');
  advance(scan);
  return null;
}

function parseEscape(scan: Scan): JsonFailure | null {
  advance(scan);
  const char = peek(scan);
  if (char === '') return failure(scan, 'escape');
  if (char === 'u') {
    advance(scan);
    return parseHex(scan);
  }
  if ('"\\/bfnrt'.includes(char)) {
    advance(scan);
    return null;
  }
  return failure(scan, 'escape');
}

function parseHex(scan: Scan): JsonFailure | null {
  for (let count = 0; count < 4; count += 1) {
    if (!isHex(peek(scan))) return failure(scan, 'unicode');
    advance(scan);
  }
  return null;
}

function parseNumber(scan: Scan): JsonFailure | null {
  if (peek(scan) === '-') advance(scan);
  const integer = consumeInt(scan);
  if (integer) return integer;
  const fraction = consumeFrac(scan);
  if (fraction) return fraction;
  return consumeExp(scan);
}

function consumeInt(scan: Scan): JsonFailure | null {
  const char = peek(scan);
  if (!isDigit(char)) {
    return failure(scan, char === '' ? 'truncated' : 'number');
  }
  if (char === '0') {
    advance(scan);
    if (isDigit(peek(scan))) return failure(scan, 'number');
    return null;
  }
  while (isDigit(peek(scan))) advance(scan);
  return null;
}

function consumeFrac(scan: Scan): JsonFailure | null {
  if (peek(scan) !== '.') return null;
  advance(scan);
  if (!isDigit(peek(scan))) return failure(scan, 'number');
  while (isDigit(peek(scan))) advance(scan);
  return null;
}

function consumeExp(scan: Scan): JsonFailure | null {
  const char = peek(scan);
  if (char !== 'e' && char !== 'E') return null;
  advance(scan);
  const sign = peek(scan);
  if (sign === '+' || sign === '-') advance(scan);
  if (!isDigit(peek(scan))) return failure(scan, 'number');
  while (isDigit(peek(scan))) advance(scan);
  return null;
}

function parseLiteral(scan: Scan): JsonFailure | null {
  const start = scan.index;
  while (continuesLiteral(scan, start)) advance(scan);
  const word = scan.text.slice(start, scan.index);
  if (LITERALS.some((item) => item === word)) return null;
  if (
    scan.index >= scan.text.length &&
    LITERALS.some((item) => item.startsWith(word))
  ) {
    return failure(scan, 'truncated');
  }
  return failure(scan, 'literal');
}

function continuesLiteral(scan: Scan, start: number): boolean {
  if (scan.index >= scan.text.length) return false;
  const next = scan.text.slice(start, scan.index + 1);
  return LITERALS.some((item) => item.startsWith(next));
}

function failure(scan: Scan, code: JsonErrorCode): JsonFailure {
  return { ok: false, line: scan.line, column: scan.column, code };
}

function skipSpace(scan: Scan): void {
  while (isJsonSpace(peek(scan))) advance(scan);
}

function advance(scan: Scan): void {
  const char = peek(scan);
  if (char === '') return;
  scan.index += 1;
  if (char === '\n') {
    scan.line += 1;
    scan.column = 1;
  } else {
    scan.column += 1;
  }
}

function peek(scan: Scan): string {
  return scan.text.charAt(scan.index);
}

function isJsonSpace(char: string): boolean {
  return char === ' ' || char === '\n' || char === '\r' || char === '\t';
}

function isDigit(char: string): boolean {
  return char >= '0' && char <= '9';
}

function isHex(char: string): boolean {
  return (
    isDigit(char) ||
    (char >= 'a' && char <= 'f') ||
    (char >= 'A' && char <= 'F')
  );
}
