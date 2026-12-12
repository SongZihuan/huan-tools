export const homeText = {
  headlineLead: '图片压缩、格式转换',
  headlineTail: '打开就能用',
  subtitle: '全部在浏览器本地完成，不上传服务器，不用登录。',
  primaryAction: '图片压缩与格式转换',
  secondaryAction: '开发者格式工具',
  toolsHeading: '工具',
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
  preview: {
    address: 'tools.song-zh.com/image/',
    beforeLabel: '原图',
    beforeSize: '2.4 MB',
    afterLabel: '压缩后',
    afterSize: '380 KB',
    savings: '节省 84%',
    note: '浏览器本地完成',
  },
} as const;
