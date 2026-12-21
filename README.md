# huan-tools

小桓工具箱，纯本地免费在线工具站。所有工具都在浏览器里运行，文件和数据不上传服务器，不需要账号。

工程约定见 [AGENTS.md](AGENTS.md)，架构见 [ARCHITECTURE.md](ARCHITECTURE.md)。

本地需要 Node.js 24 与 pnpm 12。

```shell
pnpm install
pnpm run dev
pnpm run check
pnpm test
pnpm run build
pnpm run deploy:dry-run
pnpm run test-all
pnpm run og
```

## 许可证

本仓库代码以 [MIT](LICENSE) 发布，版权为 `Copyright (c) 2026 SongZihuan`。

`web/scripts/og/fonts/` 中的 Noto Sans SC 字体文件（含同目录拉丁子集）采用
[SIL Open Font License 1.1](web/scripts/og/fonts/OFL.txt)，版权为
Adobe，保留字体名 `Source`。站点界面通过 `@fontsource-variable/noto-sans-sc`
加载的 Noto Sans SC 同样遵循该协议。字体文件不随本仓库的 MIT 协议再授权。

## 部署变量

预览、发布和回滚工作流从仓库 Variable `CLOUDFLARE_ACCOUNT_ID` 读取 Cloudflare
账号 ID。Cloudflare API Token 只从 Secret `CLOUDFLARE_API_TOKEN` 读取。
