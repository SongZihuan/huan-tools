import type { CleanAction } from './core/clean.ts';

export const textFocuses = ['count', 'spaces', 'width'] as const;

export type TextFocus = (typeof textFocuses)[number];

export const textToolText = {
  title: '字数统计与文本清理',
  description:
    '在浏览器里统计字数、字符、行数、段落和阅读时长，并清理空格、空行和全角半角。',
  keywords: ['字数', '字符', '文本清理', '全角', '半角'],
  features: {
    count: '字数统计',
    spaces: '去除空格空行',
    width: '全角半角转换',
  },
  input: '文本',
  words: '字数',
  characters: '字符数',
  lines: '行数',
  paragraphs: '段落数',
  reading: '阅读时长',
  readingValue: (minutes: number) =>
    minutes === 0 ? '0 分钟' : `约 ${minutes} 分钟`,
  copy: '复制结果',
  copied: '已复制',
  copyFailed: '复制失败',
  clear: '清空',
  undo: '撤销',
  actions: {
    spaces: '去除多余空格',
    blankLines: '去除空行',
    newlines: '换行整理',
    toHalf: '转半角',
    toFull: '转全角',
    upper: '转大写',
    lower: '转小写',
  } satisfies Record<CleanAction, string>,
} as const;
