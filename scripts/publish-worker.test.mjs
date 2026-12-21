import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { describe, it } from 'node:test';

const cwd = new URL('..', import.meta.url);

function check(branch, mode, env = {}) {
  const result = spawnSync('sh', ['scripts/publish-worker.sh', 'check'], {
    cwd,
    env: {
      PATH: process.env.PATH,
      WRANGLER_COMMAND: 'deploy',
      WORKERS_CI: '1',
      WORKERS_CI_BRANCH: branch,
      WORKER_PUBLISH_MODE: mode,
      ...env,
    },
  });
  assert.ifError(result.error);
  return result.status;
}

describe('Workers Builds', () => {
  it('allows only main to deploy and other named branches to preview', () => {
    assert.equal(check('main', 'deploy'), 0);
    assert.equal(check('main', 'preview'), 1);
    assert.equal(check('feature/main', 'preview'), 0);
    assert.equal(check('feature/main', 'deploy'), 1);
  });

  it('rejects a missing branch, a direct publish, and a local deploy', () => {
    assert.equal(check('', 'preview'), 1);
    assert.equal(check('', 'deploy'), 1);
    assert.equal(check('main', ''), 1);
    assert.equal(check('main', 'deploy', { WORKERS_CI: '' }), 1);
  });

  it('keeps local Wrangler dev available', () => {
    assert.equal(check('', '', { WORKERS_CI: '', WRANGLER_COMMAND: 'dev' }), 0);
  });
});

it('blocks swapped dashboard commands before calling Wrangler', () => {
  for (const [mode, branch] of [
    ['deploy', 'feature'],
    ['preview', 'main'],
    ['deploy', ''],
  ]) {
    const result = spawnSync('sh', ['scripts/publish-worker.sh', mode], {
      cwd,
      env: { PATH: '/usr/bin:/bin', WORKERS_CI: '1', WORKERS_CI_BRANCH: branch },
    });
    assert.ifError(result.error);
    assert.equal(result.status, 1);
    assert.match(result.stderr.toString(), /Only main can deploy|Push a branch/);
  }
});
