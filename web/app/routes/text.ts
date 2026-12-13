export const homeText = {
  title: '打开即用的免费工具',
  searchLabel: '搜索工具',
  searchPlaceholder: '搜索名称、简介或关键词',
  searchEmpty: '没有匹配的工具。',
  savedEmpty: '还没有收藏的工具。',
  savedMiss: '已收藏的工具里没有找到匹配项。',
  faqHeading: '常见问题',
  faqs: [
    {
      question: '文件会上传到服务器吗？',
      answer: '不会。文件只留在这台设备上。',
    },
    {
      question: '需要登录或付费吗？',
      answer: '不需要。没有账号，也不用付费。',
    },
    {
      question: '打开网页就能直接处理吗？',
      answer: '可以。打开页面就能处理，不用安装。',
    },
    {
      question: '支持哪些图片格式或大文件？',
      answer:
        '图片工具支持 JPEG、PNG 和 WebP。单张不超过 40 MB，边长不超过 8192 像素。',
    },
  ],
} as const;
