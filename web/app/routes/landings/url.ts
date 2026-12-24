import { toolLanding } from '#/features/tools/index.ts';
import { type PublicPage, pageTitle } from '#/lib/site-meta.ts';

const { path, title, summary } = toolLanding('url');

export const urlLanding = {
  page: {
    path,
    heading: title,
    title: pageTitle(title),
    description:
      '在线编码或解码 URL 组件与完整链接，并查看查询参数。输入内容仅在浏览器本地处理。',
    ogDescription: summary,
  } satisfies PublicPage,
  usage:
    '选择组件编码或完整链接模式，输入内容后查看编码结果、解码结果及链接中的查询参数。',
  faqs: [
    {
      question: '组件编码和完整链接编码有什么区别？',
      answer:
        '组件编码用于单个参数值；完整链接模式会保留链接结构并处理其内容。',
    },
    {
      question: 'URL 中的中文可以解码吗？',
      answer: '可以。将百分号编码的 URL 粘贴到输入框即可查看解码结果。',
    },
    {
      question: '为什么有些输入无法解码？',
      answer: '不完整或无效的百分号编码会提示错误，请检查输入内容。',
    },
  ],
} as const;
