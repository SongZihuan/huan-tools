import { toolLanding } from '#/features/tools/index.ts';
import { type PublicPage, pageTitle } from '#/lib/site-meta.ts';

const { path, title, summary } = toolLanding('width-convert');

export const widthConvertLanding = {
  page: {
    path,
    heading: title,
    title: pageTitle(title),
    description:
      '在线把字母、数字和符号在全角与半角之间转换，结果可复制，内容只在浏览器本地处理。',
    ogDescription: summary,
  } satisfies PublicPage,
  usage:
    '打开后默认选中全角半角转换。粘贴文本后选择转换方向，结果写回输入框，可再复制。',
  faqs: [
    {
      question: '如何把全角字符转成半角？',
      answer:
        '粘贴文本后点击转半角，全角字母、数字、符号和全角空格会转为半角。',
    },
    {
      question: '如何把半角字符转成全角？',
      answer: '粘贴文本后点击转全角，半角字母、数字、符号和空格会转为全角。',
    },
    {
      question: '转换时文本会上传到服务器吗？',
      answer: '不会。文本只在当前浏览器中处理，不会上传服务器。',
    },
  ],
} as const;
