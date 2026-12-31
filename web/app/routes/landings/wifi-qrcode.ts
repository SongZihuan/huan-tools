import { toolLanding } from '#/features/tools/index.ts';
import { type PublicPage, pageTitle } from '#/lib/site-meta.ts';

const { path, title, summary } = toolLanding('wifi-qrcode');

export const wifiQrcodeLanding = {
  page: {
    path,
    heading: title,
    title: pageTitle(title),
    description:
      '在线生成 Wi-Fi 二维码，填写网络名称、密码和加密方式后即可扫码连接，内容只在浏览器本地处理。',
    ogDescription: summary,
  } satisfies PublicPage,
  usage:
    '打开后默认选中 Wi-Fi。填写网络名称、加密方式和密码，隐藏网络可打开对应开关。生成后可下载 PNG 或 SVG。',
  faqs: [
    {
      question: '如何生成 Wi-Fi 二维码？',
      answer:
        '填写网络名称，选择加密方式并输入密码，二维码会即时显示，扫描后可连接该网络。',
    },
    {
      question: '隐藏网络可以生成二维码吗？',
      answer: '可以。打开隐藏网络开关后，二维码会按隐藏网络编码。',
    },
    {
      question: 'Wi-Fi 密码会上传到服务器吗？',
      answer: '不会。网络名称和密码只在当前浏览器中处理，不会上传服务器。',
    },
  ],
} as const;
