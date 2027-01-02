export const pdfSplitFeature = {
  slug: 'pdf-split',
  toolId: 'pdf',
  tab: 'split',
  path: '/pdf-split/',
  title: '在线拆分 PDF',
  summary: '按页码范围取出 PDF 页面。',
  description: '按页码范围取出 PDF 页面，生成新文件后下载，本地处理。',
  usage: '选择一个 PDF，填写页码范围后拆分，再下载。',
  faqs: [
    {
      question: '如何按页码拆分 PDF？',
      answer: '选择 PDF，填写如 1-3,5 的页码，拆分后下载。',
    },
    { question: '页码从几开始？', answer: '从 1 开始，不能超出文档页数。' },
    { question: '文件会上传吗？', answer: '不会，只在当前浏览器中处理。' },
  ],
} as const;
