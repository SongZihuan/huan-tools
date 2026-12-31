import { toolLanding } from '#/features/tools/index.ts';
import { type PublicPage, pageTitle } from '#/lib/site-meta.ts';

const { path, title, summary } = toolLanding('logo-qrcode');

export const logoQrcodeLanding = {
  page: {
    path,
    heading: title,
    title: pageTitle(title),
    description:
      '在线生成带中心 Logo 的二维码，上传 JPG、PNG 或 WebP 图片后仍可扫描，图片只在浏览器本地读取。',
    ogDescription: summary,
  } satisfies PublicPage,
  usage:
    '打开后默认选中网址。先填写要编码的内容，再在中心 Logo 处选择 JPG、PNG 或 WebP 图片。带 Logo 时使用更高纠错等级，并把 Logo 放在中心、四周留出衬底，因此仍可扫描。可去掉 Logo，并下载 PNG 或 SVG。',
  faqs: [
    {
      question: '如何上传中心 Logo？',
      answer:
        '在中心 Logo 处选择图片。支持 JPG、PNG 和 WebP，文件不超过 5 MB。图片只在当前浏览器中读取。',
    },
    {
      question: '加上 Logo 后为什么还能扫描？',
      answer:
        '带 Logo 时工具使用纠错等级 H，Logo 放在二维码中心，四周留出与背景同色的衬底，扫描时仍能识别。',
    },
    {
      question: 'Logo 支持哪些图片格式？',
      answer:
        '支持 JPG、PNG 和 WebP。其他格式或超过 5 MB 的文件会提示无法使用。',
    },
  ],
} as const;
