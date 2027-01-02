export const textQrcodeFeature = {
  slug: 'text-qrcode',
  toolId: 'qrcode',
  tab: 'text',
  path: '/text-qrcode/',
  title: '文本二维码生成',
  summary: '把一段文本生成可扫描读取的二维码。',
  description:
    '在线把文本生成二维码，填写内容后即可预览并导出 PNG 或 SVG，文本只在浏览器本地处理。',
  usage:
    '打开后默认选中文本。输入要编码的内容，预览二维码后可下载 PNG 或 SVG。',
  faqs: [
    {
      question: '如何生成文本二维码？',
      answer: '在文本框中输入内容，二维码会即时显示，确认后即可下载。',
    },
    {
      question: '可以生成中文文本的二维码吗？',
      answer: '可以。按输入的文本原样编码，扫描后可读出相同内容。',
    },
    {
      question: '输入的文本会上传到服务器吗？',
      answer: '不会。文本只在当前浏览器中处理，不会上传服务器。',
    },
  ],
} as const;
