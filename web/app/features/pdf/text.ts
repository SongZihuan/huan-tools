import { MAX_FILE_BYTES } from './core/accept.ts';

const maxFileMb = MAX_FILE_BYTES / (1024 * 1024);

export const pdfText = {
  title: 'PDF 合并',
  description: '在浏览器里合并多个 PDF，并可调整文件顺序。',
  keywords: ['PDF', '合并', 'PDF合并'],
  chooseFiles: '选择 PDF',
  addFiles: '添加 PDF',
  merge: '合并',
  download: '下载',
  moveUp: '上移',
  moveDown: '下移',
  remove: '移除',
  errors: {
    unsupported: '请选择 PDF 文件。',
    'too-large': `单个文件超过 ${maxFileMb} MB。`,
    damaged: '这个 PDF 无法读取。',
    'need-more': '请至少加入两个 PDF。',
    merge: '合并失败，请换用其他文件再试。',
  },
} as const;
