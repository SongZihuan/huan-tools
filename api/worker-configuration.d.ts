// Cloudflare Worker 环境绑定声明（手写最小声明）。
// 本仓库无 D1、KV、R2、Service Binding 或环境变量绑定。
declare namespace Cloudflare {
  type Env = Record<string, never>;
}

type Env = Cloudflare.Env;
