export const legalText = {
  privacyTitle: '隐私政策',
  termsTitle: '服务条款',
  privacy: {
    effectiveHeading: '生效日期',
    effective: (date: string) => `本政策自 ${date} 起生效。`,
    whoHeading: '我们是谁',
    who: (name: string, operator: string, url: string) =>
      `「${name}」由${operator}个人运营，网址为 ${url}。`,
    localHeading: '本地处理',
    local:
      '图片压缩、格式转换和开发者格式工具等，均在浏览器本地完成，不会将你的文件或输入内容上传到本站服务器。',
    accessHeading: '谁会接触信息',
    access:
      '本站由 Cloudflare, Inc.（美国）托管。该服务商处理正常的网络访问请求，并保留基础访问日志，用于安全防护。',
    statsHeading: '访问统计',
    stats: [
      '正式域名使用 Cloudflare Web Analytics、Google Analytics 4，以及经本站 /hz 同源代理转发至美国的 PostHog。',
      '这些统计只记录页面浏览和轻量功能事件，例如打开工具、完成一次处理或下载。绝不记录文件内容、输入文本或搜索词。',
      'Google Analytics 4 与 PostHog 会使用 Cookie 或本地存储。你可以在浏览器设置中清除，或用拦截器停用统计。预览站点不上报这些统计。',
    ],
    retentionHeading: '保存多久',
    retention:
      '本站没有账号系统，也不保存你的文件。托管日志与第三方统计按对应服务商的默认周期保留。',
    rightsHeading: '你的权利',
    rights: (email: string) =>
      `你可以随时停止使用本站，清除浏览器数据，或发送邮件至 ${email} 咨询。`,
    changesHeading: '变更和联系',
    changes: (email: string) =>
      `本政策如有变更，会直接在本页更新，并刷新生效日期。联系邮箱：${email}。`,
  },
  terms: {
    effectiveHeading: '生效日期',
    effective: (date: string) => `本条款自 ${date} 起生效。`,
    serviceHeading: '服务是什么',
    service: (name: string) =>
      `「${name}」提供免费的纯本地在线工具，打开浏览器即可使用。`,
    dutyHeading: '你的责任',
    duty: '请合法使用工具，自行核对输出结果。处理重要文件前，请先做好备份。',
    disclaimerHeading: '免责声明',
    disclaimer:
      '工具按「现状」与「可用」状态免费提供。在法律允许的范围内，不对间接损失承担责任。',
    lawHeading: '适用法律',
    law: '本条款适用中华人民共和国法律。',
    changesHeading: '变更和联系',
    changes: (email: string) =>
      `运营者保留调整工具和更新本条款的权利。变更直接在本页公布，并刷新生效日期。联系邮箱：${email}。`,
  },
} as const;
