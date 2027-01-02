export const pdfMergeFeature = {
  slug: 'pdf-merge',
  toolId: 'pdf',
  tab: 'merge',
  path: '/pdf-merge/',
  title: '在线合并 PDF',
  summary: '按顺序把多个 PDF 合成一个文件。',
  description: '按顺序把多个 PDF 合成一个文件，调整顺序后下载，本地处理。',
  usage: '加入多个 PDF，调整顺序后合并，再下载。',
  faqs: [
    {
      question: '如何合并多个 PDF？',
      answer: '加入至少两个 PDF 后合并，再下载。',
    },
    { question: '可以调整顺序吗？', answer: '可以，使用上移和下移。' },
    { question: '文件会上传吗？', answer: '不会，只在当前浏览器中处理。' },
  ],
} as const;
