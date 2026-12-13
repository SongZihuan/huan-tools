import { type PublicPage, pageTitle } from '#/lib/site-meta.ts';

export const base64Landing = {
  page: {
    path: '/base64/',
    heading: 'Base64 编码与解码',
    title: pageTitle('Base64 编码与解码'),
    description:
      '在线进行 UTF-8 文本的 Base64 编码与解码，支持 URL-safe 格式，内容只在浏览器本地处理。',
    ogDescription: '在线转换 UTF-8 文本与 Base64。',
  } satisfies PublicPage,
  usage:
    '输入文本并选择编码或解码方向，结果会即时生成。需要在 URL 中使用时，可启用 URL-safe 格式。',
  faqs: [
    {
      question: 'Base64 是加密方式吗？',
      answer: '不是。Base64 是编码格式，不能用于保护敏感信息。',
    },
    {
      question: '中文文本可以进行 Base64 编码吗？',
      answer: '可以。工具使用 UTF-8 处理中文和其他 Unicode 文本。',
    },
    {
      question: '什么是 URL-safe Base64？',
      answer: '它将标准 Base64 中的加号和斜线替换为适合 URL 的字符。',
    },
  ],
} as const;
