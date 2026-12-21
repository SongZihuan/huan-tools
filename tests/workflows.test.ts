import { expect, test } from 'vitest';
import { job, readWorkflow } from './yaml.ts';

test('检查工作流在指向 main 的 PR 和推送 main 时触发', () => {
  const on = readWorkflow('test.yml').on as Record<string, unknown>;
  expect(on.pull_request).toMatchObject({ branches: ['main'] });
  expect(on.push).toMatchObject({ branches: ['main'] });
});

test('检查工作流可被发布工作流调用，且内容权限为只读', () => {
  const workflow = readWorkflow('test.yml');
  expect(workflow.on).toHaveProperty('workflow_call');
  expect(workflow.permissions).toMatchObject({ contents: 'read' });
});

test('检查工作流设置东八区且不执行 wrangler deploy', () => {
  const workflow = readWorkflow('test.yml');
  expect(workflow.env).toMatchObject({ TZ: 'Asia/Shanghai' });
  const steps = job(workflow, 'test').steps as { run?: string }[];
  const runs = steps.map((step) => step.run ?? '').join('\n');
  expect(runs).toContain('pnpm run check');
  expect(runs).toContain('pnpm test');
  expect(runs).toContain('pnpm run build');
  expect(runs).not.toContain('wrangler deploy --env="" --message');
  expect(runs).toContain('deploy:dry-run');
});

test('预览只在同仓库、非草稿、基线为 main 时部署', () => {
  const deploy = job(readWorkflow('preview.yml'), 'deploy');
  const condition = String(deploy.if);
  expect(condition).toContain('head.repo.full_name == github.repository');
  expect(condition).toContain('draft == false');
  expect(condition).toContain("base.ref == 'main'");
});

test('预览关闭或转为草稿时下线，并设置禁止收录', () => {
  const workflow = readWorkflow('preview.yml');
  expect(workflow.env).toMatchObject({ SITE_NOINDEX: '1' });
  const cleanup = String(job(workflow, 'cleanup').if);
  expect(cleanup).toContain("action == 'closed'");
  expect(cleanup).toContain("action == 'converted_to_draft'");
});

test('预览 SITE_URL 优先用 PREVIEW_SITE_URL，否则按 PR 号拼 workers.dev', () => {
  const siteUrl = String(
    (readWorkflow('preview.yml').env as { SITE_URL: string }).SITE_URL,
  );
  expect(siteUrl).toContain('vars.PREVIEW_SITE_URL');
  expect(siteUrl).toContain('https://pr-{0}-huan-tools.songzihuan.workers.dev');
});

test('预览、发布和回滚的账号 ID 只读仓库变量 CLOUDFLARE_ACCOUNT_ID', () => {
  for (const name of ['preview.yml', 'release.yml', 'rollback.yml']) {
    const accountId = String(
      (readWorkflow(name).env as { CLOUDFLARE_ACCOUNT_ID: string })
        .CLOUDFLARE_ACCOUNT_ID,
    );
    const accountVar = ['$', '{{ vars.CLOUDFLARE_ACCOUNT_ID }}'].join('');
    expect(accountId).toBe(accountVar);
  }
});

test('预览、发布和回滚工作流不含明文 Cloudflare 账号 ID', () => {
  const text = ['preview.yml', 'release.yml', 'rollback.yml']
    .map((name) => JSON.stringify(readWorkflow(name)))
    .join('\n');
  expect(text).not.toMatch(/[0-9a-f]{32}/);
});

test('预览 Worker 名默认是 huan-tools', () => {
  const workerName = String(
    (readWorkflow('preview.yml').env as { WORKER_NAME: string }).WORKER_NAME,
  );
  expect(workerName).toContain("'huan-tools'");
});

test('工作流不再因未配置账号变量而退出', () => {
  const text = ['preview.yml', 'release.yml', 'rollback.yml']
    .map((name) => JSON.stringify(readWorkflow(name)))
    .join('\n');
  expect(text).not.toContain('不要把账号 ID 写进工作流');
});

test('预览探活请求 /api/health，密钥只从 Secret 读取', () => {
  const steps = job(readWorkflow('preview.yml'), 'deploy').steps as {
    run?: string;
    env?: Record<string, string>;
  }[];
  const health = steps.find((step) => step.run?.includes('/api/health'));
  expect(health?.run).toContain('/api/health');
  const tokenUses = steps.flatMap((step) => Object.values(step.env ?? {}));
  const secretRef = ['$', '{{ secrets.CLOUDFLARE_API_TOKEN }}'].join('');
  expect(tokenUses).toContain(secretRef);
  const text = JSON.stringify(readWorkflow('preview.yml'));
  expect(text).not.toContain('wrangler secret put');
});

test('发布工作流只在 v* tag 触发，并先确认提交在 origin/main', () => {
  const workflow = readWorkflow('release.yml');
  expect(workflow.on).toMatchObject({ push: { tags: ['v*'] } });
  const steps = job(workflow, 'on-main').steps as { run?: string }[];
  expect(steps.some((step) => step.run?.includes('origin/main'))).toBe(true);
});

test('发布作业复用检查工作流，再用 wrangler deploy 上线', () => {
  const workflow = readWorkflow('release.yml');
  expect(job(workflow, 'test').uses).toBe('./.github/workflows/test.yml');
  const steps = job(workflow, 'deploy').steps as { run?: string }[];
  expect(
    steps.some((step) => step.run?.includes('wrangler deploy --env=""')),
  ).toBe(true);
});

test('回滚只在手动输入 rollback 时执行 wrangler rollback', () => {
  const workflow = readWorkflow('rollback.yml');
  expect(workflow.on).toHaveProperty('workflow_dispatch');
  const rollback = job(workflow, 'rollback');
  expect(rollback.if).toBe("inputs.confirm == 'rollback'");
  const steps = rollback.steps as { run?: string }[];
  expect(steps.some((step) => step.run?.includes('wrangler rollback'))).toBe(
    true,
  );
});

test('四条工作流都固定东八区', () => {
  for (const name of [
    'test.yml',
    'preview.yml',
    'release.yml',
    'rollback.yml',
  ]) {
    expect(readWorkflow(name).env).toMatchObject({ TZ: 'Asia/Shanghai' });
  }
});
