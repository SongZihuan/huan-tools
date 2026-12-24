import { toolLanding } from '#/features/tools/index.ts';
import { type PublicPage, pageTitle } from '#/lib/site-meta.ts';

const { path, title, summary } = toolLanding('timestamp');

export const timestampLanding = {
  page: {
    path,
    heading: title,
    title: pageTitle(title),
    description:
      '在线转换 Unix 时间戳与日期时间，支持秒、毫秒以及本地时区、UTC 和常用时区，输入仅在浏览器本地处理。',
    ogDescription: summary,
  } satisfies PublicPage,
  usage:
    '输入 Unix 时间戳或日期时间，选择秒、毫秒及目标时区，即可查看转换结果和 ISO 8601 格式。',
  faqs: [
    {
      question: '秒和毫秒时间戳有什么区别？',
      answer: '秒时间戳通常为 10 位，毫秒时间戳通常为 13 位。',
    },
    {
      question: '可以转换成 UTC 时间吗？',
      answer: '可以。选择 UTC 或其他可用时区，结果会按该时区显示。',
    },
    {
      question: '支持日期时间转时间戳吗？',
      answer: '支持。输入日期时间即可查看对应的秒和毫秒时间戳。',
    },
  ],
} as const;
