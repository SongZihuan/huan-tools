/**
 * 依赖输入：类名列表。
 * 目标输出：合并后的 Tailwind 类名。
 * 任务边界：与业务无关的 className 合并。不访问网络，不读配置。
 */
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
