export const cleanSpacesFeature = {
  slug: 'clean-spaces',
  toolId: 'text',
  tab: 'spaces',
  path: '/clean-spaces/',
  title: '去除空格空行',
  summary: '去掉多余空格和空行，并整理换行。',
  description:
    '在线去除文本中的多余空格和空行，并整理换行，处理结果可复制，内容只在浏览器本地完成。',
  usage:
    '打开后默认选中去除空格空行。粘贴文本后可去除多余空格、去除空行或整理换行，结果写回输入框，可再复制。',
  faqs: [
    {
      question: '如何去掉多余空格？',
      answer:
        '粘贴文本后点击去除多余空格，连续空格会收成一个，行首行尾空白也会去掉。',
    },
    {
      question: '如何去掉空行？',
      answer:
        '粘贴文本后点击去除空行，连续空行会收成一行，段落之间原有的单个空行会保留。',
    },
    {
      question: '清理时文本会上传到服务器吗？',
      answer: '不会。文本只在当前浏览器中处理，不会上传服务器。',
    },
  ],
} as const;
