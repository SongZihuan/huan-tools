# Bugbot 审查规则

本文件只约束 `huan-tools`。`AGENTS.md` 与 `ARCHITECTURE.md` 的优先级更高。

只评论本次 diff
新引入的、可复现的问题。撤销这次改动后仍然存在的问题不要报。格式、未使用变量和类型错误交给
biome 与 tsc。

## 产品边界

- 工具在浏览器本地处理。工具模块不得上传文件、输入文本或处理结果，也不得调用
  `fetch` 或其他网络接口。
- 统计只允许出现在 `analytics`
  模块，并且只上报页面浏览、工具选择和操作次数。文件名、文件内容和输入文本不得进入统计、日志或错误响应。
- 工具模块之间不得引用内部文件，只能通过各自的
  `index.ts`。新增工具应登记到注册表，而不是改页面模板。

## 密钥与部署

- 仓库、工作流、日志和响应里不得出现密钥、API Token 或恢复码。账号 ID 只从仓库
  Variable `CLOUDFLARE_ACCOUNT_ID` 读取。Worker
  名可以在工作流里写公开默认值，并用 GitHub Variables 覆盖。流水线不得修改
  Secret。
- 不要引入 D1、KV、R2 或账号系统。
- `run_worker_first` 只放行 `/api/*` 与 `/hz/*`。`/hz/*` 只能转发到 PostHog US
  的白名单路径，并去掉 Cookie。

## SEO 与安全头

- 公开页要有独立标题、描述和 canonical。404 必须 `noindex`，且不得进入 sitemap。
- 预览构建必须带 `SITE_NOINDEX=1`。`SITE_URL` 不是合法 origin 时构建应失败。
- `_headers` 的 `style-src` 为 `'self' 'unsafe-inline'`。`script-src` 保持
  `'self'`。`connect-src` 只放行本站和统计服务，不放行其他域名。
- 带内容哈希的资源只放在 `/_h/`，由 `/_h/*` 使用长缓存。页面保持 `no-cache`。
