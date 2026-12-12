export const homeText = {
  title: '本地在线工具箱',
  subtitle: '全部在浏览器本地完成，不上传服务器，免登录即开即用。',
  searchLabel: '搜索工具',
  searchPlaceholder: '搜索名称、简介或关键词',
  searchEmpty: '没有匹配的工具。',
  whyHeading: '为什么在本地处理',
  benefits: [
    {
      id: 'local',
      title: '不上传服务器',
      description: '文件只留在这台设备上。',
    },
    {
      id: 'instant',
      title: '零等待即开即用',
      description: '打开页面就能处理，不用安装。',
    },
    {
      id: 'free',
      title: '免费免登录',
      description: '不需要账号，也不用付费。',
    },
  ],
} as const;
