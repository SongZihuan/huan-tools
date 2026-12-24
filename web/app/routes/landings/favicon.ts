import { toolLanding } from '#/features/tools/index.ts';
import { type PublicPage, pageTitle } from '#/lib/site-meta.ts';

const { path, title, summary } = toolLanding('favicon');

export const faviconLanding = {
  page: {
    path,
    heading: title,
    title: pageTitle(title),
    description:
      '在线从图片生成网站 Favicon，提供多尺寸 PNG 与 ICO 文件打包下载，图片只在浏览器本地处理。',
    ogDescription: summary,
  } satisfies PublicPage,
  usage:
    '上传一张图片，在 Favicon 面板生成网站图标。工具会输出 16、32、180、512 像素的 PNG 和多尺寸 ICO。',
  faqs: [
    {
      question: '如何生成网站 Favicon？',
      answer: '选择图片并打开 Favicon 面板，点击生成后即可打包下载。',
    },
    {
      question: 'Favicon 支持哪些输出尺寸？',
      answer: '会生成 16、32、180、512 像素的 PNG，以及多尺寸 ICO 文件。',
    },
    {
      question: '上传的图片会发送到服务器吗？',
      answer: '不会。图片在当前浏览器中处理，不会上传服务器。',
    },
  ],
} as const;
