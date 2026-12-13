import type { LegalArticle } from '../article.ts';
import type { LegalSite } from './site.ts';

export function article(site: LegalSite): LegalArticle {
  const email = site.supportEmail;
  return {
    updated: `生效日期：${site.legal.effectiveDate}。`,
    sections: [
      {
        heading: '服务是什么',
        paragraphs: [
          `「${site.name}」（${site.url}）提供在浏览器里使用的免费工具，包括图片压缩与格式转换、favicon 生成，以及 JSON 格式化、时间戳、Base64 和 URL 编解码。本站由个人开发者${site.legal.operator}运营，页面上的名称是${site.owner}。支持邮箱是 ${email}。`,
          '这些工具在你的浏览器本地完成处理，文件和输入内容不上传到本站服务器。本站不提供账号，也不收费。处理结果请你自行核对后再使用。',
        ],
      },
      {
        heading: '你的责任',
        paragraphs: [
          '你应保证自己有权使用所提供的文件、名称和文本，并不用本服务处理误导他人、侵犯他人权利或违反规则的内容。下载或复制之后的使用和由此产生的纠纷，由你负责。处理重要文件前，请先自行备份。',
        ],
      },
      {
        heading: '免责',
        paragraphs: [
          '本服务按现状提供。打开、处理或下载可能因网络或浏览器限制暂时失败。我们不保证处理结果满足任何特定格式、平台或用途的要求。',
        ],
      },
      {
        heading: '适用法律',
        paragraphs: [
          '本条款适用中华人民共和国法律。发生争议时，双方先协商；协商不成的，按法律规定处理。',
        ],
      },
      {
        heading: '变更和联系',
        paragraphs: [
          `我们可能更新本条款。变更时会更新本页的生效日期，并在本网址发布。问题请发邮件到 ${email}。`,
        ],
      },
    ],
  };
}
