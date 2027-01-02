import { toolLanding } from '#/features/tools/index.ts';
import { type PublicPage, pageTitle } from '#/lib/site-meta.ts';

const { path, title, summary } = toolLanding('word-count');

export const wordCountLanding = {
  page: {
    path,
    heading: title,
    title: pageTitle(title),
    description:
      '在线统计字数、字符数、行数、段落数和阅读时长，粘贴文本后即时显示结果，内容只在浏览器本地处理。',
    ogDescription: summary,
  } satisfies PublicPage,
  usage:
    '打开后默认选中字数统计。把文本粘贴到输入框，字数、字符数、行数、段落数和阅读时长会即时更新。',
  faqs: [
    {
      question: '如何统计一段文本的字数？',
      answer: '将文本粘贴到输入框，字数、字符数、行数和段落数会即时显示。',
    },
    {
      question: '字数是怎么计算的？',
      answer:
        '汉字各计一字，连续字母或数字计一词。阅读时长按每分钟 400 字估算。',
    },
    {
      question: '输入的文本会上传到服务器吗？',
      answer: '不会。文本只在当前浏览器中处理，不会上传服务器。',
    },
  ],
} as const;
