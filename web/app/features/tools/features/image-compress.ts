export const imageCompressFeature = {
  slug: 'image-compress',
  toolId: 'image',
  tab: 'compress',
  path: '/image-compress/',
  title: '图片压缩',
  summary: '调整压缩质量和最大宽高，批量压缩 JPG、PNG、WebP 图片。',
  description:
    '在线压缩 JPG、PNG、WebP 图片，可调整输出质量与最大宽高，支持画质对比和批量打包下载，图片只在浏览器本地处理。',
  usage:
    '拖入、粘贴或选择一张或多张图片，调整质量和最大宽高后即可对比压缩前后体积与画质，确认后可单张下载或打包为 ZIP 下载。',
  faqs: [
    {
      question: '如何减小图片体积？',
      answer:
        '选择图片后可调低质量滑块，或设置最大宽度与最大高度；也可把输出格式改为 WebP 或 JPEG 来进一步减小体积。',
    },
    {
      question: '为什么 PNG 无法调整质量？',
      answer:
        'PNG 是无损格式，不支持质量参数。如需进一步压缩体积，可将输出格式切换为 WebP 或 JPEG，或限制最大宽高。',
    },
    {
      question: '单张图片大小和尺寸有限制吗？',
      answer:
        '支持 JPG、PNG、WebP 格式，单张文件不超过 40 MB，边长不超过 8192 像素。所有处理均在当前浏览器本地完成，不会上传服务器。',
    },
  ],
} as const;
