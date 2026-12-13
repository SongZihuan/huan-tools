export const headerText = {
  share: '分享',
  copied: '已复制',
  copyFailed: '复制失败',
  save: '收藏',
  saved: '已收藏',
  showSaved: '只看已收藏',
  showAll: '查看全部',
  viewSaved: '查看已收藏',
  saveHint: '可按 ⌘D 或 Ctrl+D 收藏本站，或在工具页点星标收藏常用工具。',
  saveTool: (title: string) => `收藏${title}`,
  unsaveTool: (title: string) => `取消收藏${title}`,
} as const;
