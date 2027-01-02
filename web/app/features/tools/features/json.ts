export const jsonFeature = {
  slug: 'json',
  toolId: 'devformat',
  tab: 'json',
  path: '/json/',
  title: 'JSON 格式化与校验',
  summary: '在线格式化、压缩和校验 JSON。',
  description:
    '在线格式化、压缩和校验 JSON，支持选择缩进或按 key 排序。内容仅在浏览器本地处理，不会上传。',
  usage:
    '粘贴 JSON 后选择缩进方式，内容会即时格式化并显示语法错误。也可以压缩 JSON，或按 key 排序。',
  faqs: [
    {
      question: '如何格式化 JSON？',
      answer: '将 JSON 文本粘贴到输入框，格式化结果会即时显示在输出区。',
    },
    {
      question: '格式化工具会上传输入内容吗？',
      answer: '不会。JSON 只在当前浏览器中处理，不会上传服务器。',
    },
    {
      question: 'JSON 格式错误时怎么办？',
      answer: '工具会标出错误所在的行和列，修正输入后即可查看结果。',
    },
  ],
} as const;
