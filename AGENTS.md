# AGENTS.md

本文件为 Agent 开发的工作约定，开始工作前请先阅读
[ARCHITECTURE.md](ARCHITECTURE.md) 了解项目的设计结构和约束。

## 目录结构

_下列目录都是约定位置。空目录不会入库（除非放
`.gitkeep`），所以仓库里现在可能看不到，需要时再添加。_

- `.github`、`.vscode` 为共享的开发文件，本地的私有配置应被 .gitignore 忽略。
- `api` 边缘转发层（Cloudflare Worker），负责 `/hz/*` 统计转发、`/api/health`
  探活与 API 版本检查，没有业务数据。
- `web` 前端服务，全部工具都在这里。
- `shared` 无状态的前后端共享层（目前包含 API 契约版本常量）。
- `tests` 项目集成测试和验收测试。

### 文档结构

- `AGENTS.md`、`ARCHITECTURE.md`
  文档为项目的执行宪法，约束力仅次于用户的直接指令。
  - `AGENTS.md` 为工作过程约束，指导如何正确的编写代码。
  - `ARCHITECTURE.md`
    为工作结果的约束，指导代码应该是什么样子，必须包含每个已实现模块的简要说明（具体说明在模块的
    `index.ts` 或具体文件的顶部）和仓库目录结构。
- `docs` 为由 Agent 维护的文档，仅供参考。
- `README.md` 为人类阅读的项目快速上手指南，仅供参考。

只写已经实现的内容，不写执行计划。

## 产品约束

- 所有工具纯浏览器本地运行。用户的文件和输入内容不上传服务器，不写入日志，不进入统计事件。
- 没有账号、付费和后端数据库。
- 工具模块（`features/<工具>/`）不发任何网络请求，不保存用户的文件和输入内容。统计请求只在
  `analytics` 模块里发出。
- 新增工具走「新增一个工具模块并登记」的路径，不改已有工具和工具页模板。每个功能都有独立功能页，首页卡片链到默认功能页，卡片标签列出该工具的全部功能。

## UI/UX

视觉设计令牌来自 shadcn 预设 `b3FPiSzTwe`（style rhea、neutral、blue、
lucide、Noto Sans、JetBrains Mono
标题）。不要自行编写颜色、字体等设计令牌。以真实预览页作为设计稿。

### 设计原则

- 不要使用中点“·”作为文案的分隔符，如果有，移除它。标题分隔用“ - ”，不用“|”。
- 不要在界面添加冗余的解释性描述文本。
- 界面文案符合当前界面面向的人群，容易理解但不要过于口语化，长短适合其功能场景，不要冗余和随意造词。
- 界面元素尽量光学对齐；有嵌套的地方，圆角同心。
- 减少需要用户判断才能继续的交互；必须选择时，放在用户本来就要做选择的位置。按信息优先级组织页面。
- 少用装饰性 Eyebrow（眉题）和
  Overline（标题上方的小标签）。只有它提供主标题没有的分类、上下文或关键信息时才保留。层次靠字号、字重、间距和留白建立。
- 同一页主按钮不宜多，不混用两种按钮风格。状态提示用弹窗。
- 输入框字号不小于 16px。iOS 下载优先用 Web Share API。

## 前端

- 前端使用 Vite 打包，React Router 8 技术栈。
- 构建时预渲染首页、各工具页、隐私政策、服务条款和
  404（SSG），打包为静态资源，没有 SSR 运行时。工具的交互在浏览器里完成。
- 目录结构严格划分（均在 `web/` 下）：
  - `app` 源码文件
    - `components` 无状态等纯 UI 组件，不涉及业务逻辑。
    - `features` 有状态等业务功能组件。
    - `lib` 无状态等纯逻辑代码。
    - `routes` 无状态的页面路由。
    - `styles` 样式表。
    - `app.css` 入口样式表。
    - `entry.server.tsx` 预渲染期间的服务入口组件。
    - `root.tsx` 入口组件。
    - `routes.ts` 路由配置。
    - `vite-env.d.ts` 构建期环境变量类型。
  - `public` 资源文件（不经过 Vite 压缩）
  - `scripts` 脚本文件（只服务于构建、打包和被测试）
  - `config.json` 前端业务配置，站点信息在其中的 `site` 字段。

模块测试与被测代码放在同一目录。只有独立于单个模块的前端集成测试才放在
`web/tests`。

### 代码原则

以下路径相对于 `web/`。

- `app/components/`：纯界面组件，不知道「图片」「JSON」这些业务概念，数据和文案由调用方通过
  props 传入（通用的界面文案，如「关闭」，在 `app/components/ui/text.ts`）。
- `app/features/<业务>/`：一个业务的全部代码。只在这个业务里用到的工具函数也放在这里，即使它看起来像通用工具。
- `app/lib/`：与业务无关、换一个产品也能直接用的能力。
- `app/routes/`：页面组装与页面 meta，不写业务逻辑。

**引用方向：**

| 目录               | 可以引用                                         | 不能引用                   |
| ------------------ | ------------------------------------------------ | -------------------------- |
| `routes/`          | `features/` 的 `index.ts`、`components/`、`lib/` | 其他位置的业务内部文件     |
| `features/<业务>/` | 其他业务的 `index.ts`、`components/`、`lib/`     | 其他业务的内部文件         |
| `components/`      | `components/`、`lib/`                            | `features/`                |
| `lib/`             | `lib/`                                           | `components/`、`features/` |

- 业务之间的依赖是单向的：`image`、`devformat`、`qrcode`、`text`、`pdf` ←
  `tools` ← `routes`。工具模块之间互不引用，由 `tools` 注册表统一收集。
- 引用路径：同目录内用 `./`，跨目录用 `#/` 别名（`web/package.json` 的
  `imports`，`#/*` 指向 `web/app/`）。

### 核心约束

- 纯静态站：React Router 8 在构建时预渲染页面，部署到 Workers Static
  Assets。前端静态资源不提供 `/api` 路径。
- 前端不引用后端运行时代码，只允许通过 `@huan-tools/api/rpc` 导入纯类型。`fetch`
  只允许写在
  `web/app/lib/api.ts`，工具模块（`features/image/`、`features/devformat/`、`features/qrcode/`、`features/text/`、`features/pdf/`）禁止调用
  `fetch`。
- 工具逻辑分两层：`core/` 是不碰
  DOM、不发请求的纯逻辑（解析、格式化、尺寸计算、编码），其余文件才可使用
  Canvas、File 等浏览器接口。
- 界面文案写在各模块自己的
  `text.ts`（`as const`），不直接写在组件里。站点信息（站名、站长、导航、引流链接等）在
  `web/config.json`。
- 视觉只来自 shadcn 预设的令牌与 Tailwind 类名，产品代码不写 `style`。CSP 的
  `style-src` 为 `'self' 'unsafe-inline'`，供组件库写入内联样式；`script-src`
  保持 `'self'`。
- `components` 和 `features` 必须用二级目录区分模块，严禁平铺。
- 严禁直接在 `web/app` 顶层目录写新的逻辑文件，必须分类到具体位置。
- 组件的基础文案在目录的 `text.ts` 文件，严禁混入代码。
- 前端的业务配置在 `web/config.json`，严禁混入代码。
- 访问统计只上报页面浏览、工具选择和操作类型这类计数，不上报文件名、文件内容、输入文本和处理结果。

### 前端模块的形态

**工具模块**

一个工具一个模块。`index.ts` 为出口，导出工具组件和页面 meta，不导出内部文件。

- `core/` 为纯逻辑，便于单元测试。
- `.ts` 为需要浏览器接口的处理与状态。
- `.tsx` 为界面。

```text
# 以 image 为例

web/app/features/image/
├─ index.ts          # 模块的导出文件（其他模块只从这里引用）
├─ core/             # 格式映射、尺寸计算、favicon 规格、ICO 编码等纯逻辑
├─ canvas.ts         # 解码、缩放、重新编码（使用 Canvas）
├─ image-tool.tsx    # 工具界面
└─ text.ts
```

**组件模块**

- 组件类型分组：
  - ui: 基础组件，例如：按钮。
  - layout：布局组件，例如：页首、页脚、工具页模板。

**逻辑模块**

- `web/app/lib/` 下平铺与业务无关的 `.ts` 文件。

## 后端

`api/` 是 Cloudflare Worker 边缘转发层，负责 `/hz/*` 统计转发、`/api/health`
探活与 `/api/*` 契约版本检查，没有业务数据和数据库。

- 使用 Vite 打包为单文件 Worker，减少冷启动延迟；`tsc -p tsconfig.types.json`
  产出 `api/dist/types/app.d.ts`，通过 `@huan-tools/api/rpc`
  提供给前端做类型推断。
- 目录结构严格划分（均在 `api/` 下）：
  - `src` 源码
    - 各功能的模块，以二级目录形式组成（`posthog/`、`version/`）。
    - `app.ts`：服务组装入口，链式注册路由并导出 `AppType`。
    - `node.ts`：无状态的本地 Node HTTP 服务对 `app.ts` 的入口封装（用于
      `pnpm run dev:api` 本地调试）。
    - `worker.ts`：无状态的 Cloudflare Workers 对 `app.ts` 的入口封装。
  - `tests` 后端集成测试。
  - `scripts` 脚本文件（只服务于构建、打包）。
  - `.env.example`：本地开发环境变量示例。
  - `worker-configuration.d.ts`：手写的最小 Cloudflare Worker
    绑定类型声明（只声明本仓库实际用到的绑定/环境）。`pnpm run typegen:wrangler`
    输出到已忽略的
    `.wrangler/worker-configuration.d.ts`，不覆盖此手写文件、不入库。

### 核心约束

- 无状态，不保存任何数据，不读取业务请求正文。
- `/api/*` 经过 `version` 中间件校验 `X-Api-Version`（未携带或与
  `shared/api-version.ts` 一致时放行，不一致返回 409 `api_outdated`）。
- 只转发 `/hz/*` 到统计服务，不放行其他外部域名，且不被 API 版本中间件拦截。
- 密钥不进仓库、issue、PR 和日志。

## 模块化开发原则

- 优先使用以「业务」为单元的模块切分方式，而不是以「技术架构」为单元的切分方式。
- 确保服务于相同「业务」或「任务」的代码相互接近，而不是分散的。
- 业务配置和代码逻辑分离，业务数据应提取到配置文件或环境变量中。
- 单元测试放在模块中，符合就近原则。
- 前端或后端独立的集中测试放在 `web/tests`、`api/tests` 目录中。
- 前后端联合的集中或验收测试放在顶层的 `tests` 目录。

## 代码边界

- `scripts`、`web/scripts` 与 `api/scripts`
  只能放构建、发包的脚本代码，禁止混入部署代码，禁止被产品源码依赖。
- 这类目录里，顶级 `.ts` 文件可在命令行执行（无导出函数），二级目录下的 `.ts`
  文件只导出函数。
- 能归属到 `api` 或 `web` 的代码就不要放在顶层。
- `api` 与 `web` 不得相互引用运行时代码。
- 无状态代码（例如 `lib`、`core`）必须只包含纯逻辑，不得有全局状态，不发请求。

## 代码可读性原则

- 代码的可读性高于一切。
- 代码的易阅读、易理解性高于易编写性，应首先确保代码易阅读和理解。
- 前后端各模块的「依赖输入」「目标输出」「任务边界」统一写在该模块 `index.ts`
  的头部注释中。
- 模块的单元测试就近放在模块目录内，与被测代码同目录，命名为
  `*.test.ts`；仓库根目录 `tests/` 只放整体测试和跨模块约束。

**编写新代码和新需求时，应遵守：**

- 使用 biome 和 tsc 工具检查问题。二者属于质量检查，不属于测试。
- 优先解决问题而非使用 `biome-ignore`
  等注释压制报错，当且仅当修复这些错误反而不利于「易阅读」和「易理解」时才压制报错并报告用户。
- 宁可创建新目录或新文件，也不破坏目录结构和分组约定。
- 宁可创造新模块，也不让旧模块承担更多原本不属于他的工作。
- 坚持开闭原则：除非是抽象层面或代码实现层面的改变，新的需求加入通常不应改动旧的代码逻辑，而应作为已有抽象的新实现。
- 坚持单一职责原则：一个新的独立需求的加入通常不应涉及两个以上的模块的修改，否则可能应将其视为独立模块。

**维护旧代码时：**

- 不要为了遵守已有约定就违背「代码可读性高于一切」的原则，而写出「补丁式」的代码。
- 必要时提取模块重构，以满足「开闭原则」或「单一职责原则」。

## 测试原则

测试用 Vitest。`biome` 和 `typescript`
的类型检查不属于测试，而属于代码质量的静态检查。

### 写测试

- 一条用例只断言一条可观察结果。标题写出输入、字段和比较对象。不使用「符合预期」「选文案」「原样传递」。
- 断言公共结果：函数返回值、输出文件的字节与尺寸、对外请求字段。不锁调用顺序、私有状态、全组合快照，也不对整份对象做
  `deepEqual`。
- 文案和模块 `text.ts` 的同一常量比较。
- 次数、尺寸上限、默认质量从导出的常量或配置读取。计算终值这类规格可以锁具体数字，因为改它们就应该让测试失败。
- 每个用例自备时钟。不用 `Date.now()`，不在多个 `test`
  之间改同一个时钟或客户端。
- 工作流和配置文件只断言语义：分支、权限、密钥来源、是否部署。不锁缩进和整文件逐行相等。用依赖
  `yaml` 解析，不手写 YAML 解析器。
- 不为覆盖率补测试。
- 工具模块的 `core/` 必须有就近单元测试。有测试保证工具模块不引用网络接口。

### 用测试

- 提交前跑 `pnpm test`。模块测试在对应包目录跑。`web`
  里的用例不要从仓库根用同一相对路径去跑。
- 失败时先分清是契约破了，还是测试锁了无关细节。不为变绿去更新快照、放宽断言，或改产品文案来迁就测试。文案以用户写的为准。
- 脆弱测试挡住新需求时停下来报告，不绕过，也不改测试。

### 改测试

- 用户没要求时，只为新行为加测试。
- 用户要求改时，只去掉「无关改动也会红」的锁。部署契约和「工具不上传」的契约保持会失败。
- 改完跑受影响的测试，并说明哪些契约仍然会被这次改动打红。

## 代码托管

代码由 `git` 管理，并托管于 GitHub 平台。

- 禁止推送到 `main` 分支。必须走 PR。
- 只有 `main` 与 tag，不设 `develop`。
- `main` 禁止强推和删除，必须处理 PR 评论，不开自动合并。
- PR 使用 rebase merge。仓库开启合并后自动删除分支。
- 功能分支 rebase 之后使用 `git push --force-with-lease`。
- 提交身份：`user.name` 为 `Song, Zihuan`，`user.email` 为
  `songzihuan@song-zh.com`。
- 本地 checkpoint 提交使用 `backlog: checkpoint #n`。推送前 rebase 压掉。
- AI 审查固定使用 Bugbot，所有 PR（含文档）每次推送自动审查。本文件和
  [ARCHITECTURE.md](ARCHITECTURE.md) 高于 Bugbot 规则。

## 项目部署

项目部署在 Cloudflare，只用免费额度。构建和部署使用 GitHub Actions。

- 目标为 `main` 的 PR（含草稿）运行检查、测试和构建。检查工作流本身不部署；
  合入 `main` 的代码由 `main-preview.yml` 复用它检查。
- 只有 Open 的非草稿 PR 部署预览。关闭、合并或转回草稿时下线。
- 推送到 `main` 后上传 Worker 版本并挂上预览别名 `main`，不切换生产流量。
- 推送 `v*` tag 时部署生产。打生产 tag 前默认先问维护者。
- 部署声明（含 `custom_domain`）只写在 `wrangler.jsonc`。
- 工作流时区固定为 `Asia/Shanghai`。
- 流水线不修改 Secret。

## 提交前验收

代码在提交前通过质量检查、测试、构建与部署 dry-run（可用 `pnpm run test-all`
串行执行）。

```shell
# 类型生成（变更 wrangler.jsonc、API 路由或 React Router 路由后执行）
pnpm run typegen

# 质量检查（Biome + 分层 tsc）
# 如果出于可读性使用了 biome-ignore，必须报告用户，并在 PR 说明
pnpm run check

# 测试（Vitest：先构建 web，再依次运行 test:web / test:api / test:tests）
# 失败若是因为测试锁了无关细节，必须报告用户，并在 PR 说明，不擅自改测试
pnpm test

# 构建（web + api 单文件 Worker 与 RPC 声明）
pnpm run build

# 部署配置 dry-run（只覆盖 release 使用的顶层配置，不覆盖 preview 的 previews 配置）
pnpm run deploy:dry-run
```
