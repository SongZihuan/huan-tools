import { expect, test } from 'vitest';
import { formatJson } from './json.ts';

const compact = { indent: 'minify', sortKeys: false } as const;

test('空白 JSON 格式化结果为空字符串', () => {
  const outcome = formatJson(' \n\t ', { indent: 'space2', sortKeys: false });
  expect(outcome.ok ? outcome.text : null).toBe('');
});

test('{"b":1,"a":2} 用两空格展开时 b 仍在 a 前面', () => {
  const outcome = formatJson('{"b":1,"a":2}', {
    indent: 'space2',
    sortKeys: false,
  });
  expect(outcome.ok ? outcome.text : null).toBe('{\n  "b": 1,\n  "a": 2\n}');
});

test('{"a":1} 用四空格展开时缩进为四个空格', () => {
  const outcome = formatJson('{"a":1}', { indent: 'space4', sortKeys: false });
  expect(outcome.ok ? outcome.text : null).toBe('{\n    "a": 1\n}');
});

test('{"a":1} 用 Tab 展开时缩进为制表符', () => {
  const outcome = formatJson('{"a":1}', { indent: 'tab', sortKeys: false });
  expect(outcome.ok ? outcome.text : null).toBe('{\n\t"a": 1\n}');
});

test('带空格的 {"a": 1} 压缩后没有空白', () => {
  const outcome = formatJson('{ "a": 1 }', compact);
  expect(outcome.ok ? outcome.text : null).toBe('{"a":1}');
});

test('按 key 排序后 a 排在 b 前面', () => {
  const outcome = formatJson('{"b":1,"a":2}', {
    indent: 'minify',
    sortKeys: true,
  });
  expect(outcome.ok ? outcome.text : null).toBe('{"a":2,"b":1}');
});

test('嵌套对象的 key 也会排序', () => {
  const outcome = formatJson('{"z":{"b":1,"a":2},"a":0}', {
    indent: 'minify',
    sortKeys: true,
  });
  expect(outcome.ok ? outcome.text : null).toBe('{"a":0,"z":{"a":2,"b":1}}');
});

test('排序时数组元素顺序保持不变', () => {
  const outcome = formatJson('[2,1]', { indent: 'minify', sortKeys: true });
  expect(outcome.ok ? outcome.text : null).toBe('[2,1]');
});

test('按 key 排序时「代」排在「名」前面', () => {
  const outcome = formatJson('{"名":1,"代":2}', {
    indent: 'minify',
    sortKeys: true,
  });
  expect(outcome.ok ? outcome.text : null).toBe('{"代":2,"名":1}');
});

test('格式化保留字符串里的 emoji', () => {
  const outcome = formatJson('{"e":"😀"}', compact);
  expect(outcome.ok ? outcome.text : null).toBe('{"e":"😀"}');
});

test('{ "a": 1, } 的错误码是 trailing', () => {
  const outcome = formatJson('{ "a": 1, }', compact);
  expect(outcome.ok ? null : outcome.code).toBe('trailing');
});

test('{ "a": 1, } 的错误列是 9', () => {
  const outcome = formatJson('{ "a": 1, }', compact);
  expect(outcome.ok ? null : outcome.column).toBe(9);
});

test('[1,] 的错误码是 trailing', () => {
  const outcome = formatJson('[1,]', compact);
  expect(outcome.ok ? null : outcome.code).toBe('trailing');
});

test('{a:1} 的错误码是 quote', () => {
  const outcome = formatJson('{a:1}', compact);
  expect(outcome.ok ? null : outcome.code).toBe('quote');
});

test('未结束的字符串在第 2 行报错', () => {
  const outcome = formatJson('{\n"a":', compact);
  expect(outcome.ok ? null : outcome.line).toBe(2);
});

test('tru 的错误码是 truncated', () => {
  const outcome = formatJson('tru', compact);
  expect(outcome.ok ? null : outcome.code).toBe('truncated');
});

test('true 后面的多余内容错误码是 extra', () => {
  const outcome = formatJson('true true', compact);
  expect(outcome.ok ? null : outcome.code).toBe('extra');
});

test('非法转义 \\q 的错误码是 escape', () => {
  const outcome = formatJson('"\\q"', compact);
  expect(outcome.ok ? null : outcome.code).toBe('escape');
});

test('前导零数字 01 的错误码是 number', () => {
  const outcome = formatJson('01', compact);
  expect(outcome.ok ? null : outcome.code).toBe('number');
});

test('超过安全整数的 9007199254740993 原样保留', () => {
  const outcome = formatJson('9007199254740993', compact);
  expect(outcome.ok ? outcome.text : null).toBe('9007199254740993');
});

test('超大指数 1e400 原样保留', () => {
  const outcome = formatJson('1e400', compact);
  expect(outcome.ok ? outcome.text : null).toBe('1e400');
});

test('极小指数 1e-400 原样保留', () => {
  const outcome = formatJson('1e-400', compact);
  expect(outcome.ok ? outcome.text : null).toBe('1e-400');
});

test('负零 -0 原样保留', () => {
  const outcome = formatJson('-0', compact);
  expect(outcome.ok ? outcome.text : null).toBe('-0');
});

test('按 key 排序时保留 __proto__', () => {
  const outcome = formatJson('{"a":2,"__proto__":1}', {
    indent: 'minify',
    sortKeys: true,
  });
  expect(outcome.ok ? outcome.text : null).toBe('{"__proto__":1,"a":2}');
});

test('未排序时数字键 2 和 1 保持输入顺序', () => {
  const outcome = formatJson('{"b":1,"2":2,"1":3}', compact);
  expect(outcome.ok ? outcome.text : null).toBe('{"b":1,"2":2,"1":3}');
});
