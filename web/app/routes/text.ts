export const homeText = {
  title: '打开即用的免费工具',
  searchLabel: '搜索工具',
  searchPlaceholder: '搜索名称、简介或关键词',
  searchEmpty: '没有匹配的工具。',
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

export const toolLandingHeadings = {
  usage: '使用方法',
  faq: '常见问题',
} as const;

export const toolLandingText = {
  json: {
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
  },
  timestamp: {
    usage:
      '输入 Unix 时间戳或日期时间，选择秒、毫秒及目标时区，即可查看转换结果和 ISO 8601 格式。',
    faqs: [
      {
        question: '秒和毫秒时间戳有什么区别？',
        answer: '秒时间戳通常为 10 位，毫秒时间戳通常为 13 位。',
      },
      {
        question: '可以转换成 UTC 时间吗？',
        answer: '可以。选择 UTC 或其他可用时区，结果会按该时区显示。',
      },
      {
        question: '支持日期时间转时间戳吗？',
        answer: '支持。输入日期时间即可查看对应的秒和毫秒时间戳。',
      },
    ],
  },
  base64: {
    usage:
      '输入文本并选择编码或解码方向，结果会即时生成。需要在 URL 中使用时，可启用 URL-safe 格式。',
    faqs: [
      {
        question: 'Base64 是加密方式吗？',
        answer: '不是。Base64 是编码格式，不能用于保护敏感信息。',
      },
      {
        question: '中文文本可以进行 Base64 编码吗？',
        answer: '可以。工具使用 UTF-8 处理中文和其他 Unicode 文本。',
      },
      {
        question: '什么是 URL-safe Base64？',
        answer: '它将标准 Base64 中的加号和斜线替换为适合 URL 的字符。',
      },
    ],
  },
  url: {
    usage:
      '选择组件编码或完整链接模式，输入内容后查看编码结果、解码结果及链接中的查询参数。',
    faqs: [
      {
        question: '组件编码和完整链接编码有什么区别？',
        answer:
          '组件编码用于单个参数值；完整链接模式会保留链接结构并处理其内容。',
      },
      {
        question: 'URL 中的中文可以解码吗？',
        answer: '可以。将百分号编码的 URL 粘贴到输入框即可查看解码结果。',
      },
      {
        question: '为什么有些输入无法解码？',
        answer: '不完整或无效的百分号编码会提示错误，请检查输入内容。',
      },
    ],
  },
  favicon: {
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
  },
} as const;
