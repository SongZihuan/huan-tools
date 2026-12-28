import { MAX_LOGO_BYTES } from './core/logo.ts';

const maxLogoMb = MAX_LOGO_BYTES / (1024 * 1024);

export const qrcodeText = {
  title: '二维码生成器',
  description:
    '在浏览器里把网址、文本或 Wi-Fi 生成二维码，可改颜色并加上中心 Logo。',
  keywords: ['二维码', 'QR', 'Wi-Fi', '网址'],
  kinds: {
    url: '网址',
    text: '文本',
    wifi: 'Wi-Fi',
  },
  kindLabel: '内容类型',
  urlLabel: '网址',
  urlPlaceholder: 'https://example.com',
  textLabel: '文本',
  wifiSsid: '网络名称',
  wifiPassword: '密码',
  wifiAuth: '加密方式',
  wifiHidden: '隐藏网络',
  auth: {
    WPA: 'WPA/WPA2',
    WEP: 'WEP',
    nopass: '无密码',
  },
  foreground: '前景色',
  background: '背景色',
  logo: '中心 Logo',
  clearLogo: '去掉 Logo',
  preview: '二维码预览',
  previewEmpty: '填写内容后显示二维码',
  downloadPng: '下载 PNG',
  downloadSvg: '下载 SVG',
  errorTitle: '无法生成',
  errors: {
    empty: '请先填写要编码的内容。',
    payload: '内容过长，无法生成二维码。',
    unsupported: '请选择 JPG、PNG 或 WebP 图片。',
    'too-large': `Logo 文件超过 ${maxLogoMb} MB。`,
    damaged: '这张图片已损坏，或浏览器无法读取。',
    encode: '浏览器未能导出这个文件。',
  },
} as const;
