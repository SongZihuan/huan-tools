export const urlQrcodeFeature = {
  slug: 'url-qrcode',
  toolId: 'qrcode',
  tab: 'url',
  path: '/url-qrcode/',
  title: '网址二维码生成',
  summary: '把网址生成可扫描打开的二维码。',
  description:
    '在线把网址生成二维码，填写链接后即可预览并导出 PNG 或 SVG，内容只在浏览器本地处理。',
  usage:
    '打开后默认选中网址。输入要打开的链接，预览二维码后可下载 PNG 或 SVG。',
  faqs: [
    {
      question: '如何生成网址二维码？',
      answer: '在网址框中输入链接，二维码会即时显示，确认后即可下载。',
    },
    {
      question: '扫描后会打开这个网址吗？',
      answer: '会。二维码按输入的网址编码，扫描后可打开对应页面。',
    },
    {
      question: '输入的网址会上传到服务器吗？',
      answer: '不会。网址只在当前浏览器中处理，不会上传服务器。',
    },
  ],
} as const;
