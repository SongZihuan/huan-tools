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

type JsonNode =
  | { readonly kind: 'null' }
  | { readonly kind: 'boolean'; readonly value: boolean }
  | { readonly kind: 'string'; readonly value: string }
  | { readonly kind: 'number'; readonly raw: string }
  | { readonly kind: 'array'; readonly items: readonly JsonNode[] }
  | {
      readonly kind: 'object';
      readonly entries: readonly (readonly [string, JsonNode])[];
    };

type Parsed = JsonNode | JsonFailure;

type Property =
  | { readonly key: string; readonly value: JsonNode }
  | JsonFailure;

type Step = { readonly kind: 'done' } | { readonly kind: 'more' } | JsonFailure;

export function formatJson(
  input: string,
  options: JsonFormatOptions,
): JsonOutcome {
  if (input.trim() === '') return { ok: true, text: '' };
  const scan: Scan = { text: input, index: 0, line: 1, column: 1 };
  const parsed = parseValue(scan, 0);
  if (isFailure(parsed)) return parsed;
  skipSpace(scan);
  if (scan.index < scan.text.length) return failure(scan, 'extra');
  const node = options.sortKeys ? sortNode(parsed) : parsed;
  return { ok: true, text: printNode(node, indentSpace(options.indent), 0) };
}

function indentSpace(indent: JsonIndent): number | string | undefined {
  if (indent === 'space2') return 2;
  if (indent === 'space4') return 4;
  if (indent === 'tab') return '\t';
  return undefined;
}

function sortNode(node: JsonNode): JsonNode {
  if (node.kind === 'array') {
    return { kind: 'array', items: node.items.map((item) => sortNode(item)) };
  }
  if (node.kind !== 'object') return node;
  const entries = node.entries.map((entry): [string, JsonNode] => [
    entry[0],
    sortNode(entry[1]),
  ]);
  entries.sort((left, right) => compareKeys(left[0], right[0]));
  return { kind: 'object', entries };
}

function compareKeys(left: string, right: string): number {
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

function printNode(
  node: JsonNode,
  space: number | string | undefined,
  depth: number,
): string {
  if (node.kind === 'array') return printArray(node.items, space, depth);
  if (node.kind === 'object') return printObject(node.entries, space, depth);
  return printScalar(node);
}

function printScalar(node: JsonNode): string {
  if (node.kind === 'null') return 'null';
  if (node.kind === 'boolean') return node.value ? 'true' : 'false';
  if (node.kind === 'number') return node.raw;
  if (node.kind === 'string') return JSON.stringify(node.value);
  return '';
}

function printArray(
  items: readonly JsonNode[],
  space: number | string | undefined,
  depth: number,
): string {
  if (items.length === 0) return '[]';
  const unit = indentUnit(space);
  const printed = items.map((item) => printNode(item, space, depth + 1));
  if (unit == null) return `[${printed.join(',')}]`;
  const inner = unit.repeat(depth + 1);
  return `[\n${printed.map((item) => `${inner}${item}`).join(',\n')}\n${unit.repeat(depth)}]`;
}

function printObject(
  entries: readonly (readonly [string, JsonNode])[],
  space: number | string | undefined,
  depth: number,
): string {
  if (entries.length === 0) return '{}';
  const unit = indentUnit(space);
  const fields = entries.map(
    ([key, value]) =>
      `${JSON.stringify(key)}:${unit == null ? '' : ' '}${printNode(value, space, depth + 1)}`,
  );
  if (unit == null) return `{${fields.join(',')}}`;
  const inner = unit.repeat(depth + 1);
  return `{\n${fields.map((field) => `${inner}${field}`).join(',\n')}\n${unit.repeat(depth)}}`;
}

function indentUnit(space: number | string | undefined): string | null {
  if (space == null) return null;
  return typeof space === 'number' ? ' '.repeat(space) : space;
}

function parseValue(scan: Scan, depth: number): Parsed {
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

function parseObject(scan: Scan, depth: number): Parsed {
  advance(scan);
  skipSpace(scan);
  if (peek(scan) === '}') {
    advance(scan);
    return { kind: 'object', entries: [] };
  }
  const entries: [string, JsonNode][] = [];
  for (;;) {
    const property = parseProperty(scan, depth);
    if (isFailure(property)) return property;
    putEntry(entries, property.key, property.value);
    const step = separatorAt(scan, '}');
    if (isFailure(step)) return step;
    if (step.kind === 'done') return { kind: 'object', entries };
  }
}

function putEntry(
  entries: [string, JsonNode][],
  key: string,
  value: JsonNode,
): void {
  const index = entries.findIndex((entry) => entry[0] === key);
  if (index < 0) {
    entries.push([key, value]);
    return;
  }
  entries[index] = [key, value];
}

function parseArray(scan: Scan, depth: number): Parsed {
  advance(scan);
  skipSpace(scan);
  if (peek(scan) === ']') {
    advance(scan);
    return { kind: 'array', items: [] };
  }
  const items: JsonNode[] = [];
  for (;;) {
    const item = parseValue(scan, depth);
    if (isFailure(item)) return item;
    items.push(item);
    const step = separatorAt(scan, ']');
    if (isFailure(step)) return step;
    if (step.kind === 'done') return { kind: 'array', items };
  }
}

function parseProperty(scan: Scan, depth: number): Property {
  skipSpace(scan);
  if (peek(scan) !== '"') {
    return failure(scan, peek(scan) === '' ? 'truncated' : 'quote');
  }
  const key = parseString(scan);
  if (isFailure(key)) return key;
  if (key.kind !== 'string') return failure(scan, 'string');
  skipSpace(scan);
  if (peek(scan) !== ':') {
    return failure(scan, peek(scan) === '' ? 'truncated' : 'colon');
  }
  advance(scan);
  const value = parseValue(scan, depth);
  if (isFailure(value)) return value;
  return { key: key.value, value };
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

function parseString(scan: Scan): Parsed {
  advance(scan);
  let value = '';
  for (;;) {
    const next = readStringChar(scan);
    if (next === 'end') return { kind: 'string', value };
    if (typeof next !== 'string') return next;
    value += next;
  }
}

function readStringChar(scan: Scan): string | JsonFailure | 'end' {
  const char = peek(scan);
  if (char === '') return failure(scan, 'string');
  if (char === '"') {
    advance(scan);
    return 'end';
  }
  if (char === '\\') return readEscape(scan);
  if (char.charCodeAt(0) < 0x20) return failure(scan, 'control');
  advance(scan);
  return char;
}

function readEscape(scan: Scan): string | JsonFailure {
  advance(scan);
  const char = peek(scan);
  if (char === '') return failure(scan, 'escape');
  if (char === 'u') {
    advance(scan);
    return readHex(scan);
  }
  const decoded = SIMPLE_ESCAPES[char];
  if (decoded == null) return failure(scan, 'escape');
  advance(scan);
  return decoded;
}

const SIMPLE_ESCAPES: Readonly<Record<string, string>> = {
  '"': '"',
  '\\': '\\',
  '/': '/',
  b: '\b',
  f: '\f',
  n: '\n',
  r: '\r',
  t: '\t',
};

function readHex(scan: Scan): string | JsonFailure {
  let hex = '';
  for (let count = 0; count < 4; count += 1) {
    const char = peek(scan);
    if (!isHex(char)) return failure(scan, 'unicode');
    hex += char;
    advance(scan);
  }
  return String.fromCharCode(Number.parseInt(hex, 16));
}

function parseNumber(scan: Scan): Parsed {
  const start = scan.index;
  const problem = readNumber(scan);
  if (problem) return problem;
  return { kind: 'number', raw: scan.text.slice(start, scan.index) };
}

function readNumber(scan: Scan): JsonFailure | null {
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

function parseLiteral(scan: Scan): Parsed {
  const start = scan.index;
  while (continuesLiteral(scan, start)) advance(scan);
  const word = scan.text.slice(start, scan.index);
  if (word === 'true') return { kind: 'boolean', value: true };
  if (word === 'false') return { kind: 'boolean', value: false };
  if (word === 'null') return { kind: 'null' };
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

function isFailure(value: Parsed | Property | Step): value is JsonFailure {
  return 'ok' in value;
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
