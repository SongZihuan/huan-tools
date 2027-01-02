# 系统架构

本文为
`huan-tools`（小桓工具箱，纯本地免费在线工具站）的整体架构文档，涵盖前端目标、工具模块、边缘转发层、仓库目录结构与构建产物。各模块的依赖输入、目标输出和任务边界写在该模块
`index.ts` 的头部。过程约定见 [AGENTS.md](AGENTS.md)。

## 整体概览

`huan-tools` 采用前后端同仓、单 Worker
部署的无服务架构。工具全部在浏览器里运行，没有后端数据库：

```text
浏览器 → huan-tools Worker
          ├─ 静态资源 → Workers Static Assets（web/build/client/）
          └─ /hz/*   → PostHog US（同域转发，仅正式域名的前端会请求）
```

- **前端（`web/`）**：React Router 8
  构建期预渲染的纯静态站。每个工具的处理都在浏览器本地完成，文件和输入内容不上传服务器。`web/app/lib/api.ts`
  为唯一 `fetch` 出口（基于 `hc<AppType>`，附带版本头并派发版本过期事件）。
- **边缘转发层（`api/`）**：无状态的 Cloudflare Worker。`GET /api/health`
  返回探活状态，`/api/*` 校验 `X-Api-Version`，`/hz/*` 转发给统计服务。提供
  `worker.ts`（生产/预览）与
  `node.ts`（本地调试）两个入口。没有业务数据、账号、支付和其他接口。
- **共享层（`shared/`）**：无状态常量包 `@huan-tools/shared`，存放前后端共用的
  API 契约版本常量（`api-version.ts`）。

`run_worker_first` 包含 `/api/*` 与 `/hz/*`。没有命中静态文件的路径返回预渲染的
`404.html`，状态码 404，不回退 `index.html`。

## 前端架构（`web/`）

### 前端目标

- 预渲染首页、各功能页、隐私政策、服务条款和
  404。每个功能页有独立的标题、描述和正文，面向自然搜索。预渲染等待 React
  流写完水合脚本后再落盘，浏览器才能水合并交互。
- 用户打开工具页即可在浏览器里完成处理并下载结果，不需要账号。
- 页首放站名、头像，以及「代码小桓」外链和分享当前页。页脚放版权、法务页，以及站长的个人站点、App
  官网生成器、GitHub 和 X。
  页脚专属链接在 `web/config.json` 的 `site.footerOnlyLinks`
  中配置，不进入工具页推荐列表。
- 新增工具时，只新增一个工具模块并在注册表与功能页表登记；每个功能都有独立功能页，首页卡片链到默认功能页，卡片标签列出该工具的全部功能。页面模板、路由、首页列表、站点地图与
  `llms.txt`
  自动带上。首页标题和搜索框居中，按名称、简介和关键词筛选注册表。首页输出带
  publisher 的 WebSite 结构化数据，底部常见问题带 FAQPage 结构化数据。

站点名称、导航、引流链接、法务页标题、运营者、联系邮箱、生效日期和版权持有者在
`web/config.json`。页脚版权年份在构建时按 `Asia/Shanghai`
取当年后拼上。法务页说明工具在本地处理文件，以及访问统计的范围。

### 上游依赖

- shadcn 预设 `b3FPiSzTwe`（style rhea、baseColor neutral、theme
  blue、iconLibrary lucide、font noto-sans、fontHeading
  jetbrains-mono）：界面的设计令牌和基础组件；中文字形由
  `@fontsource-variable/noto-sans-sc` 按 `unicode-range` 分片补齐。
- 访问统计服务：Cloudflare Web Analytics、GA4、PostHog。没有业务
  API，也没有人机校验。

### 前端模块设计

源码在 `web/app/features/`。`components` 分 `ui` 与 `layout`，不平铺。

#### 工具注册表与功能页表（`tools`）

收集所有工具与功能页，供路由、首页、工具页互链、站点地图和 `llms.txt` 使用。

- 工具定义包含：路径标识、标题、描述、关键词、图标和工具组件。工具组件按需加载。
- `features/` 维护全站唯一功能页表 `toolFeaturePages`（16
  个功能）：所属工具、功能标识、path、title、summary、description、使用方法和常见问题。
- 注册表是有序列表。首页按它排列工具卡片，卡片链接指向各工具默认功能页，卡片标签列出该工具全部功能，并可用搜索筛同一份列表。每个功能页收尾的主按钮指向注册表里的下一项（默认功能页），到末尾后回到第一项。
- 注册表只引用各工具模块的 `index.ts`。工具模块之间互不引用。

#### 页头操作（`header`）

页头右上角的站外链接和分享。

- 「代码小桓」使用 `web/config.json` 里主机名为 `song-zh.com`
  的链接，新标签打开。点击沿用统计模块对站外链接的 `outbound_clicked`。
- 分享优先调用 Web Share API。没有该接口时复制当前页面 URL，按钮在 2
  秒内改为「已复制」。用户取消分享不做处理。

#### 工具页模板（`components/layout`）与统一外壳（`routes/tool-shell.tsx`）

所有功能页共用同一套路由外壳（`routes/tool-shell.tsx` +
`routes/feature-page.tsx`）和布局（`ToolPage`）：标题与简介、「文件在本地处理」的提示、完整工具主体插槽、使用方法、常见问题、作者卡片，以及底部收尾。收尾的主按钮去下一个工具的默认功能页，次按钮自动列出其余功能页（排除当前页自身和主按钮目标）和全部工具。工具模块只提供主体和文案。
在同一工具内切换功能时走客户端路由并保持组件挂载，已填内容或已选文件得以保留。
每个功能页的 SEO、用法和常见问题文案统一存放在
`web/app/features/tools/features/`，首页文案单独存放；站点地图的 `<lastmod>`
只追踪各页相关源码与自己的文案文件。
旧工具级路径（`/image/`、`/devformat/`、`/qrcode/`、`/text/`、`/pdf/`）全部 301
重定向到各自默认功能页，不进入站点地图和 `llms.txt`。

#### 图片工具（`image`）

图片本地压缩与格式转换。

- 格式：JPG、PNG、WebP 互转。转为 JPEG 时用白色填充透明区域。
- 质量压缩、按最大宽高限制缩放（可锁定比例）、批量处理后逐个或打包下载。打包期间按钮不可重复点击，失败时给出提示。
- 单张可分割或并排对比处理前后的画质。没有图片时，左侧是上传区，右侧参数保持可见但不可用；可以用
  Canvas 生成的示例图。拖入图片后，左侧换为画质对比。
- 生成 favicon：由一张图片输出常用尺寸的 PNG 和多尺寸 `.ico`。
- 图片压缩、格式转换与 Favicon 面板分别对应
  `/image-compress/`（默认）、`/image-convert/` 和
  `/favicon/`。路由控制面板，切换时复用工具组件以保留已选图片。`/image/` 301
  重定向到 `/image-compress/`。
- 纯逻辑（格式映射、尺寸计算、体积与节省比例、文件名、favicon 规格、ICO 与 ZIP
  编码）在 `core/`。解码、缩放和重新编码使用 Canvas，放在模块根目录。

#### 开发者格式工具（`devformat`）

开发者常用的文本格式工具。页顶标签切换四个子工具，各自使用独立规范路径：`/json/`（默认）、`/timestamp/`、`/base64/`、`/url/`。`/devformat/`
301 重定向到 `/json/`，不再通过查询参数或哈希选择标签。

- JSON：两空格、四空格或 Tab 缩进，压缩，按 key
  排序。数字字面量和未排序时的键顺序保持原样，并标出语法错误的行、列和原因。宽屏左右分栏，窄屏上下分栏。
- 时间戳：实时秒与毫秒（可暂停），十位秒与十三位毫秒互转，可选本地时区、UTC、上海、曼谷和纽约，同时给出
  ISO 8601 与易读格式。所选时区不存在的本地时间会报错。
- Base64：UTF-8 编码与解码，可选 URL-safe。
- URL：组件编码与完整链接编码。非法百分号序列和无法编码的字符会分别提示，并列出查询参数。
- 纯逻辑在 `core/`。界面只做输入、展示和剪贴板复制。

#### 字数统计与文本清理（`text`）

统计文本并做常用清理。页顶标签切换三个功能，各自使用独立规范路径：`/word-count/`（默认）、`/clean-spaces/`
和 `/width-convert/`。`/text/` 301 重定向到 `/word-count/`。

- 统计字数、字符数、行数、段落数和预估阅读时长。汉字各计一字，连续字母或数字计一词，含全角和带重音字母。阅读时长按每分钟
  400 字估算。
- 清理：去除多余空格、去除空行、换行整理、全角与半角互转、大小写转换。去除空行把连续空行收成一行，保留段落之间的单个空行。
- 清理或清空前保存原文，可用「撤销」恢复。
- 可一键复制当前文本。
- 三个功能页都渲染完整文本工具，并默认选中对应功能。切换标签时走客户端路由，不整页刷新，已输入的文本得以保留。
- 纯逻辑（统计、清理与撤销快照）分别在 `core/` 和
  `edit.ts`。界面只做输入、展示、撤销和剪贴板复制。

#### 二维码生成器（`qrcode`）

把网址、文本或 Wi-Fi 在浏览器里生成二维码。

- 网址、文本、Wi-Fi 三种内容。Wi-Fi 按
  `WIFI:T:<加密>;S:<SSID>;P:<密码>;H:<隐藏>;;` 编码，并转义 `\ ; , : "`。
- 可改前景色、背景色，并可选择仅在本地读取的中心 Logo。带 Logo 时使用纠错等级
  H。
- 导出 PNG 和 SVG。触屏移动设备上若支持文件分享则走 Web
  Share，桌面直接下载文件。
- 网址、Wi-Fi、文本与带 Logo 二维码分别对应
  `/url-qrcode/`（默认）、`/wifi-qrcode/`、`/text-qrcode/` 和
  `/logo-qrcode/`。各功能 path
  渲染完整工具并默认选中对应功能。切换选项卡时走客户端路由，`/qrcode/` 301
  重定向到 `/url-qrcode/`。
- 纯逻辑（载荷、矩阵、SVG、文件名、颜色和 Logo 校验）在 `core/`。Canvas 绘制和
  文件读取放在模块根目录。

#### PDF 工具（`pdf`）

在浏览器里合并或拆分
PDF。页顶标签切换两个功能，各自使用独立规范路径：`/pdf-merge/`（默认）、`/pdf-split/`。`/pdf/`
301 重定向到 `/pdf-merge/`。

- 选择多个
  PDF，可上移、下移调整顺序，合并后再下载。触屏移动设备优先系统分享，桌面直接下载。共用保存函数在
  `web/app/lib/save-file.ts`。
- `/pdf-merge/` 与 `/pdf-split/` 都渲染完整 PDF
  工具，并默认选中对应功能。切换标签时走客户端路由，不整页刷新，已打开的合并与拆分面板保持挂载。
- `/pdf-split/` 按页码范围取出页面，拆分后再下载。
- 纯逻辑（文件校验、合并、页码和拆分）在 `core/`。界面负责读取和下载。
- `pdf-lib` 按需加载。转图片在后续接入。

#### 访问统计（`analytics`）

访问统计只在正式域名 `tools.song-zh.com` 发送。GA4 在页面 load
后空闲加载。PostHog 精简 SDK 懒加载，事件经本站 `/hz` 转发。Cloudflare Web
Analytics 由 `song-zh.com` 区域自动注入，代码里不重复加脚本。不弹 Cookie
条，不做广告追踪。

- 上报页面浏览、离开、工具打开、处理完成、下载和站外链接点击这类操作类型与次数。
- 不上报文件名、文件内容、输入文本、搜索词和处理结果。
- GA4 衡量 ID 与 PostHog 项目 token 是公开标识，放在 `web/config.json` 的 `site`
  里。缺失或不是正式域名时跳过对应统计。不使用构建环境变量。

#### 法务页（`legal`）

隐私政策与服务条款。文案按 `{ updated, sections }`
从站点配置生成，页面用窄栏排版。生效日期在标题下方。不包含账号、付费和草稿发布开关。

#### 客户端运行时（`client`）

- 监听 Vite
  的模块预加载失败：同一会话自动刷新一次，再次失败则显示手动刷新（`PreloadNotice`）。
- 监听 `web/app/lib/api.ts` 派发的接口版本过期事件（`API_OUTDATED_EVENT`），收到
  409 `api_outdated` 时显示刷新提示（`ApiOutdatedNotice`）。
- 图片、字体和未知路由不触发自动刷新。未知路由仍走预渲染的 404 页。

## 后端架构（`api/`）

### 后端目标

- 把 `/hz/*` 同域转发给 PostHog US，让统计请求不被广告拦截规则按第三方域名拦掉。

### 上游依赖与下游对象

- **上游依赖**
  - PostHog US 采集接口。
  - 部署和运维由 Cloudflare 负责。
- **下游对象**
  - 前端的统计模块。

### 后端模块设计

源码在 `api/src/`。

#### 统计转发（`posthog`）

- 只放行 `/hz/*` 到 PostHog US 的采集与静态资源路径，不放行其他域名。
- 转发时不保留 Cookie，不记录请求正文。

#### 版本检查（`version`）

- 挂载在 `/api/*` 上，检查请求头 `X-Api-Version`。
- 未携带版本头（如流水线探活）或与 `shared/api-version.ts` 的 `API_VERSION`
  一致时放行；不一致时返回 409 `api_outdated` 与 `cache-control: no-store`。
- 不作用于 `/hz/*` 统计转发。

#### 探活（`app.ts`）

- `GET /api/health` 返回
  `{"status":"ok"}`（`cache-control: no-store`），供预览流水线探活。不读取请求正文，不记录用户内容。
- `createApp` 采用链式路由并导出 `AppType`，经 `api/tsconfig.types.json` 生成
  `api/dist/types/app.d.ts`，以 `@huan-tools/api/rpc` 暴露纯类型给前端。

### 配置

没有独立的配置模块。

- 运行时配置由 `api/src/app.ts` 加载，没有密钥。
- 站点信息、GA4 衡量 ID 和 PostHog 项目 token 在
  `web/config.json`。这些标识是公开的，不放进构建环境变量。
- 部署声明只在 `wrangler.jsonc`。控制台不另维护一份会漂移的路由或自定义域名。

### 技术组件

- Cloudflare Worker（`api/src/worker.ts`）与本地 Node HTTP
  入口（`api/src/node.ts`，供 `pnpm run dev:api` 调试）对 `app.ts`
  做无状态封装。`app.ts` 组装中间件、转发路由与探活路由。
- 响应头与 CSP 由构建期生成的 `_headers` 提供。`style-src` 为
  `'self' 'unsafe-inline'`，`script-src` 保持
  `'self'`，并按页写入该页内联脚本的哈希。首页路径 `/` 在规则排序中位于 `/*`
  之前，无法拆掉通配 CSP，因此首页哈希写入通配规则。`connect-src`
  只放行本站和统计服务，不放行其他域名。`/_h/*` 使用一年 `immutable`
  长缓存，其余路径为 `no-cache`。

## SEO 与分享

- 每个公开页都有独立的标题、描述、短 OG 描述、规范网址（canonical）和 OG /
  Twitter 标签。可收录页的 robots 为
  `index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1`。分享图是
  `web/public/og.png`（1200×630），由
  `web/scripts/generate-og.mjs`（`pnpm --filter @huan-tools/web run og` 或根目录
  `pnpm run og`）用 `web/scripts/og/template.html` 和随仓库附带的 Noto Sans SC
  渲染。画面左侧是「打开即用的免费工具」，右侧是工具箱总览窗口。404 页
  `noindex, nofollow`，且不输出 canonical 和 `og:url`。
- 十六个功能页均输出含免费 Offer 与 `zh-CN` 语言的 `WebApplication` JSON-LD。
- 构建期生成 `sitemap.xml`、`robots.txt`、`llms.txt`、`_headers` 与
  `_redirects`。站点地图和 `llms.txt`
  只含公开页（首页、十六个功能页、隐私政策与服务条款），功能页清单由单一功能页表自动派生；每个
  URL 的 `<lastmod>` 取相关页面源码的最新 Git 提交时间。无尾斜杠的路径 301
  到带尾斜杠的地址，已退役的工具级路径（含无尾斜杠与带尾斜杠）301
  到对应默认功能页。
- 站点地址默认取 `web/config.json` 的正式地址。构建时传入 `SITE_URL` 与
  `SITE_NOINDEX=1` 时，规范网址、OG 链接、`sitemap.xml` 与 `robots.txt`
  指向该地址，页面保持 `noindex, nofollow` 与 `X-Robots-Tag`。

## 仓库目录结构

根目录 `scripts/` 与 `api/scripts/` 是构建脚本的约定位置。空目录不入库。

```text
.
├─ web/                         # 前端 @huan-tools/web
│  ├─ app/
│  │  ├─ root.tsx、routes.ts、entry.server.tsx、vite-env.d.ts
│  │  ├─ routes/                # 首页、统一工具外壳、功能页、隐私政策、服务条款、404
│  │  ├─ features/              # tools、header、image、devformat、qrcode、text、pdf、analytics、legal、client
│  │  ├─ components/            # ui、layout
│  │  ├─ lib/                   # api.ts、save-file.ts 等；只有这里可以 fetch
│  │  └─ app.css、styles/
│  ├─ public/
│  ├─ scripts/
│  │  ├─ generate-og.mjs        # 渲染全站 OG 分享图
│  │  ├─ og/                    # 模板、Noto Sans SC 字体与尺寸测试
│  │  └─ build/                 # 404 归位、哈希目录校验、_headers、_redirects、llms、robots、sitemap
│  ├─ config.json
│  ├─ .env.example
│  └─ package.json、tsconfig.json、tsconfig.node.json、vite.config.ts、react-router.config.ts
├─ api/                         # 边缘转发层 @huan-tools/api
│  ├─ src/
│  │  ├─ posthog/               # /hz/* 统计转发
│  │  ├─ version/               # /api/* 契约版本检查
│  │  ├─ app.ts                 # 路由组装与 AppType 导出
│  │  ├─ node.ts                # 本地 Node HTTP 调试入口
│  │  └─ worker.ts              # Cloudflare Worker 入口
│  ├─ .env.example
│  ├─ worker-configuration.d.ts
│  └─ package.json、tsconfig.json、tsconfig.node.json、tsconfig.types.json、vite.config.ts
├─ shared/                      # 前后端共享层 @huan-tools/shared
│  ├─ api-version.ts
│  └─ package.json、tsconfig.json
├─ tests/
├─ .github/workflows/           # test.yml、preview.yml、main-preview.yml、release.yml、rollback.yml
└─ package.json、pnpm-workspace.yaml、wrangler.jsonc、biome.json、tsconfig*.json、vitest.config.ts
```

## 构建与部署

`wrangler.jsonc` 的 `build.command`（`pnpm run build`）在 wrangler
上传前执行，产出：

- `web/build/client/`：预渲染的页面和静态资源，由 Workers Static Assets
  直接返回。
- `api/dist/index.js`：`api/src/worker.ts` 由 Vite 打包成的单文件
  Worker。`wrangler.jsonc` 以 `main` 加 `no_bundle` 原样上传。

带内容哈希的构建产物写入 `/_h/`，`_headers` 用一条 `/_h/*` 规则设置
`Cache-Control: public, max-age=31536000, immutable`。构建会校验 `/_h/`
内没有未哈希文件，哈希文件也不落在该目录之外。页面与其他静态文件的
`Cache-Control` 为 `no-cache`。没有 D1、KV、R2 和 Service Binding，只用
Cloudflare 免费额度。

部署由 GitHub Actions 驱动。工作流内 `TZ=Asia/Shanghai`。

- **检查（`test.yml`）**：目标为 `main` 的 PR（含草稿）直接触发；推送到 `main`
  不直接触发，由 `main-preview.yml`
  复用。运行检查、测试和构建，不部署。`release.yml` 与 `main-preview.yml`
  复用它。
- **预览（`preview.yml`）**：目标为 `main` 的同仓库非草稿 PR 用
  `wrangler preview` 部署为 Workers Preview `pr-<PR 号>`。构建传入
  `SITE_NOINDEX=1`。`SITE_URL` 默认是
  `https://pr-<PR 号>-huan-tools.songzihuan.workers.dev`，Variable
  `PREVIEW_SITE_URL` 可覆盖。访问统计不上报。PR
  关闭、合并或转回草稿时删除预览。fork 的 PR 不部署。
- **main 预览（`main-preview.yml`）**：推送到 `main` 后复用检查，再
  `wrangler versions upload --preview-alias main`。不执行
  `wrangler deploy`，不切换生产流量。上传前用 GitHub API 查询 `main`
  最新提交，确认当前提交仍是 `main` 最新提交，已被超越则跳过。`versions upload`
  不写入 `preview_urls`；别名 URL 依赖 Version URLs 已开启。`wrangler.jsonc`
  已设置 `preview_urls: true`。构建传入 `SITE_NOINDEX=1`。`SITE_URL` 默认是
  `https://main-huan-tools.songzihuan.workers.dev`，Variable
  `MAIN_PREVIEW_SITE_URL` 可覆盖。账号 ID 只读取仓库变量
  `CLOUDFLARE_ACCOUNT_ID`，缺少时失败。
- **发布（`release.yml`）**：推送 `v*` tag 后，确认 tag 指向的提交在 `main`
  历史上，复用检查，然后 `wrangler deploy` 直接上线。打 tag 前须维护者同意。
  部署作业使用 `production` 环境，读取该环境里的生产
  `CLOUDFLARE_API_TOKEN`；仓库级同名 Secret 只用于预览。
- **回滚（`rollback.yml`）**：手动触发，输入 `rollback` 才执行
  `wrangler rollback`。回滚作业同样使用 `production` 环境。该环境只允许 `v*`
  tag，手动回滚时须选择一个 `v*` tag 运行。

Secret 只在调用 wrangler 的步骤读取。流水线不修改 Secret。
