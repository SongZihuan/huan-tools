import { expect, test } from 'vitest';
import { job, readWorkflow } from './yaml.ts';

test('检查工作流只在指向 main 的 PR 上直接触发，不监听推送 main', () => {
  const on = readWorkflow('test.yml').on as Record<string, unknown>;
  expect(Object.keys(on).sort()).toEqual(['pull_request', 'workflow_call']);
  expect(on.pull_request).toMatchObject({ branches: ['main'] });
  expect(on.push).toBeUndefined();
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

test('预览、发布、回滚和 main 预览的账号 ID 只读仓库变量 CLOUDFLARE_ACCOUNT_ID', () => {
  for (const name of [
    'preview.yml',
    'release.yml',
    'rollback.yml',
    'main-preview.yml',
  ]) {
    const accountId = String(
      (readWorkflow(name).env as { CLOUDFLARE_ACCOUNT_ID: string })
        .CLOUDFLARE_ACCOUNT_ID,
    );
    const accountVar = ['$', '{{ vars.CLOUDFLARE_ACCOUNT_ID }}'].join('');
    expect(accountId).toBe(accountVar);
  }
});

test('预览、发布、回滚和 main 预览工作流不含明文 Cloudflare 账号 ID', () => {
  const text = [
    'preview.yml',
    'release.yml',
    'rollback.yml',
    'main-preview.yml',
  ]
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

test('发布和回滚的生产作业使用 production 环境读取生产密钥', () => {
  expect(job(readWorkflow('release.yml'), 'deploy').environment).toBe(
    'production',
  );
  expect(job(readWorkflow('rollback.yml'), 'rollback').environment).toBe(
    'production',
  );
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

test('main 预览在推送 main 时触发', () => {
  expect(readWorkflow('main-preview.yml').on).toMatchObject({
    push: { branches: ['main'] },
  });
});

test('main 预览的内容权限为只读', () => {
  expect(readWorkflow('main-preview.yml').permissions).toMatchObject({
    contents: 'read',
  });
});

test('main 预览复用检查工作流', () => {
  expect(job(readWorkflow('main-preview.yml'), 'test').uses).toBe(
    './.github/workflows/test.yml',
  );
});

test('main 预览上传带 main 别名的版本', () => {
  const steps = job(readWorkflow('main-preview.yml'), 'upload').steps as {
    run?: string;
  }[];
  expect(
    steps.some((step) =>
      step.run?.includes('wrangler versions upload --preview-alias main'),
    ),
  ).toBe(true);
});

test('main 预览不执行 wrangler deploy', () => {
  const steps = job(readWorkflow('main-preview.yml'), 'upload').steps as {
    run?: string;
  }[];
  const runs = steps.map((step) => step.run ?? '').join('\n');
  expect(runs).not.toContain('wrangler deploy');
});

test('main 预览通过 GitHub API 确认当前提交仍是 main 最新提交', () => {
  const steps = job(readWorkflow('main-preview.yml'), 'upload').steps as {
    run?: string;
  }[];
  const checks = steps.filter((step) =>
    step.run?.includes('repos/${GITHUB_REPOSITORY}/git/ref/heads/main'),
  );
  expect(checks).toHaveLength(2);
  const runs = steps.map((step) => step.run ?? '').join('\n');
  expect(runs).not.toContain('git ls-remote');
  expect(runs).not.toContain('extraheader');
});

test('main 预览在提交已被 main 超越时跳过上传', () => {
  const steps = job(readWorkflow('main-preview.yml'), 'upload').steps as {
    run?: string;
  }[];
  expect(steps.some((step) => step.run?.includes('跳过上传'))).toBe(true);
});

test('main 预览缺少账号变量时失败并给出错误', () => {
  const steps = job(readWorkflow('main-preview.yml'), 'upload').steps as {
    run?: string;
  }[];
  const check = steps.find((step) =>
    step.run?.includes('CLOUDFLARE_ACCOUNT_ID'),
  );
  expect(check?.run).toContain('未配置仓库变量 CLOUDFLARE_ACCOUNT_ID');
  expect(check?.run).toContain('exit 1');
});

test('main 预览构建设置禁止收录', () => {
  expect(readWorkflow('main-preview.yml').env).toMatchObject({
    SITE_NOINDEX: '1',
  });
});

test('main 预览的 Cloudflare 密钥只从 Secret 读取', () => {
  const steps = job(readWorkflow('main-preview.yml'), 'upload').steps as {
    env?: Record<string, string>;
  }[];
  const tokenUses = steps.flatMap((step) => Object.values(step.env ?? {}));
  const secretRef = ['$', '{{ secrets.CLOUDFLARE_API_TOKEN }}'].join('');
  expect(tokenUses).toContain(secretRef);
});

test('main 预览不修改 Secret', () => {
  const text = JSON.stringify(readWorkflow('main-preview.yml'));
  expect(text).not.toContain('wrangler secret put');
});

test('五条工作流都固定东八区', () => {
  for (const name of [
    'test.yml',
    'preview.yml',
    'release.yml',
    'rollback.yml',
    'main-preview.yml',
  ]) {
    expect(readWorkflow(name).env).toMatchObject({ TZ: 'Asia/Shanghai' });
  }
});

test('检查工作流只在 PR 触发时按 PR 号分组并取消旧运行', () => {
  expect(readWorkflow('test.yml').concurrency).toEqual({
    group:
      "test-${{ github.event_name == 'pull_request' && format('pr-{0}', github.event.pull_request.number) || github.run_id }}",
    'cancel-in-progress': "${{ github.event_name == 'pull_request' }}",
  });
});

test('检查工作流的检查作业 15 分钟超时，且不按路径跳过', () => {
  const workflow = readWorkflow('test.yml');
  expect(job(workflow, 'test')['timeout-minutes']).toBe(15);
  const pr = (workflow.on as Record<string, Record<string, unknown>>)
    .pull_request;
  expect(pr).not.toHaveProperty('paths-ignore');
  expect(pr).not.toHaveProperty('paths');
});

test('回滚与发布共用 release-production 并发组且不取消进行中的运行', () => {
  // 回滚的并发放在作业级，确认字符串不匹配被跳过的运行不进入并发组。
  const rollback = readWorkflow('rollback.yml');
  expect(rollback.concurrency).toBeUndefined();
  expect(job(rollback, 'rollback').concurrency).toEqual({
    group: 'release-production',
    'cancel-in-progress': false,
  });
  expect(readWorkflow('release.yml').concurrency).toEqual({
    group: 'release-production',
    'cancel-in-progress': false,
  });
});
