export const imageConvertFeature = {
  slug: 'image-convert',
  toolId: 'image',
  tab: 'convert',
  path: '/image-convert/',
  title: '图片格式转换',
  summary: '在浏览器本地把 JPG、PNG、WebP 图片互相转换。',
  description:
    '在线将 JPG、PNG、WebP 图片互相转换，可批量处理并打包下载，转为 JPEG 时自动用白色填充透明背景，全部在浏览器本地完成。',
  usage:
    '拖入、粘贴或选择一张或多张图片，在输出格式中选择 WebP、JPEG 或 PNG，处理完成后可预览对比并单张或打包下载。',
  faqs: [
    {
      question: '支持哪些图片格式互转？',
      answer:
        '支持 JPG、PNG 和 WebP 三种格式互相转换，可一次选择多张图片批量转换并打包为 ZIP 下载。',
    },
    {
      question: '透明背景的 PNG 转成 JPEG 会怎样？',
      answer:
        'JPEG 不支持透明通道，转换时会自动用白色填充透明区域。如需保留透明背景，可选择 WebP 或 PNG。',
    },
    {
      question: '转换时图片会上传到服务器吗？',
      answer:
        '不会。解码和重新编码都在当前浏览器中完成，文件不会离开你的设备。',
    },
  ],
} as const;
