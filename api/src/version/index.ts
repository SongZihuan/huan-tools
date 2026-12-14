// version：API 契约版本检查。
//
// 依赖输入
//   - 请求头 X-Api-Version（可缺省）。
//   - shared/api-version.ts 的 API_VERSION。
// 目标输出
//   - 不带头，或与 API_VERSION 一致：放行。
//   - 不一致：409，code 为 api_outdated。
// 任务边界
//   - 不校验业务字段。只在破坏性变更时把版本加 1。

export { apiVersion } from './version.ts';
