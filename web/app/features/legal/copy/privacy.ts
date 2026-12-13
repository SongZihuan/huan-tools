import type { LegalArticle } from '../article.ts';
import type { LegalSite } from './site.ts';

export function article(site: LegalSite): LegalArticle {
  const email = site.supportEmail;
  return {
    updated: `生效日期：${site.legal.effectiveDate}。`,
    sections: [
      {
        heading: '我们是谁',
        paragraphs: [
          `本页说明「${site.name}」（${site.url}）如何处理你的信息。本站由个人开发者${site.legal.operator}运营，页面上的名称是${site.owner}。联系邮箱是 ${email}。`,
        ],
      },
      {
        heading: '本地处理',
        paragraphs: [
          '图片压缩、格式转换和 favicon 生成，以及 JSON 格式化、时间戳、Base64 和 URL 编解码，都在你的浏览器里完成。',
          '文件和你输入的文本不会上传到本站服务器，也不会写入本站的业务日志。处理结果只留在你的浏览器里，由你下载或复制。本站不提供账号。',
        ],
      },
      {
        heading: '谁会接触这些信息',
        paragraphs: [
          '网站由 Cloudflare, Inc.（美国）提供托管和网络服务，你的请求会经其境外节点处理。访问统计由 Cloudflare、Google 和 PostHog 处理，说明见「访问统计」。',
          '除法律法规要求，以及运行网站所必需之外，我们不向其他人提供你的信息。我们不出售这些信息，也不用于广告。',
        ],
      },
      {
        heading: '访问统计',
        paragraphs: [
          `为了解访客从哪里来、页面是否好用，以及工具是否被打开、处理和下载，本站使用 Cloudflare Web Analytics、Google Analytics 4 和 PostHog。这些工具不用于广告，也不做跨站广告追踪。统计只从 ${site.url} 发送。预览站、workers.dev 和本地开发不发送。`,
          'Cloudflare Web Analytics 由网站托管方自动统计访问量和页面加载性能。它不使用 Cookie，也不会把你跟踪到其他网站。',
          'Google Analytics 4 记录访问的页面、来源、站内跳转、停留时长，以及设备和大致地区。我们拒绝广告类存储，并关闭 Google signals，不用这些数据投放广告。它可能在浏览器写入用于区分访客的 Cookie。',
          'PostHog 只记录我们手工定义的操作，例如是否打开某个工具、是否完成一次处理、是否下载或复制结果、是否点了站外链接。我们关闭了自动采集、自动页面浏览、会话录屏和热图。请求先发到本站的 /hz，再由同源代理转发到 PostHog 位于美国的服务器。它会在浏览器写入 Cookie 和本地存储，用来把同一次访问里的操作串起来。我们不为匿名访客建立人员档案。',
          '以上统计都不会包含文件名、文件内容、输入文本、搜索词或处理结果。',
          '你可以在浏览器设置里删除或阻止本站的 Cookie 和本地存储。也可以安装 Google 提供的 Analytics 停用插件：https://tools.google.com/dlpage/gaoptout',
        ],
      },
      {
        heading: '保存多久',
        paragraphs: [
          '你的文件和输入内容只在浏览器里处理，本站不保存这些内容。托管方的访问日志和第三方统计由对应服务商按其规则保存。仍由我们持有的信息，在提供服务所需期间或法律法规要求的期间内保存，期满后删除或匿名化。',
        ],
      },
      {
        heading: '你的权利',
        paragraphs: [
          `你可以发邮件到 ${email}，要求查询、更正、删除或撤回同意。你也可以在浏览器里删除本站的 Cookie 和本地存储。`,
        ],
      },
      {
        heading: '未成年人',
        paragraphs: [
          '本服务是免费的在线工具，不面向儿童。我们不主动向未成年人收集信息。如果你认为我们在不知情的情况下处理了未成年人的信息，请发邮件联系我们。',
        ],
      },
      {
        heading: '变更和联系',
        paragraphs: [
          `如果我们变更本页，会更新生效日期，并在本网址发布。隐私问题请发邮件到 ${email}。`,
        ],
      },
    ],
  };
}
