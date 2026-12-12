/**
 * 依赖输入：当前主机名、正式域名，以及构建期公开统计标识。
 * 目标输出：是否允许上报，以及可用的公开标识。
 * 任务边界：本阶段只做门禁。不加载统计脚本，不读取文件名、输入文本或处理结果。
 *   标识缺失或主机不是正式域名时跳过。
 */
export { type AnalyticsGateInput, analyticsPublicId } from './report.ts';
