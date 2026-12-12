import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

export function readWorkflow(name: string): Record<string, unknown> {
  const text = readFileSync(`.github/workflows/${name}`, 'utf8');
  return parse(text) as Record<string, unknown>;
}

export function job(workflow: Record<string, unknown>, name: string) {
  const jobs = workflow.jobs as Record<string, Record<string, unknown>>;
  const value = jobs[name];
  if (!value) throw new Error(`缺少作业 ${name}`);
  return value;
}
