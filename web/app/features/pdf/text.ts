import { MAX_FILE_BYTES } from './core/accept.ts';

export const pdfText = {
  title: 'PDF 合并',
  description: '在浏览器里合并多个 PDF，并可调整文件顺序。',
  keywords: ['PDF', '合并', 'PDF合并', '拆分', 'PDF拆分'],
  chooseFiles: '选择 PDF',
  replaceFile: '更换 PDF',
  addFiles: '添加 PDF',
  merge: '合并',
  split: '拆分',
  ranges: '页码范围',
  rangesHint: '例如 1-3,5',
  pageCount: '共 {count} 页',
  download: '下载',
  moveUp: '上移',
  moveDown: '下移',
  remove: '移除',
  errors: {
    unsupported: '请选择 PDF 文件。',
    'too-large': `单个文件超过 ${MAX_FILE_BYTES / (1024 * 1024)} MB。`,
    damaged: '这个 PDF 无法读取。',
    'need-more': '请至少加入两个 PDF。',
    merge: '合并失败，请换用其他文件再试。',
    invalid: '请按 1-3,5 这样填写页码。',
    'out-of-range': '页码超出了这个 PDF 的页数。',
    split: '拆分失败，请换用其他文件再试。',
  },
} as const;
