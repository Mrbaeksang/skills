import test from 'node:test';
import assert from 'node:assert/strict';
import { authorize } from '../skills/premium-web/scripts/open.mjs';

const owner = { login: 'owner', id: 9 };
const base = { id: 1498575025, full_name: 'owner/premium-web-template', owner, private: true, permissions: { admin: true } };
const sha = 'b'.repeat(40);
test('premium-web resolves a pinned revision for the private owner only', () => {
  const api = path => ({ user: owner, 'repositories/1498575025': base, 'repos/owner/premium-web-template/commits/main': { sha } })[path];
  assert.deepEqual(authorize(api), { name: base.full_name, sha });
});
test('premium-web stops before reading content for collaborators and lookalikes', () => {
  for (const patch of [{ id: 8 }, { owner: { id: 5 } }, { private: false }, { permissions: {} }, { full_name: 'owner/fork' }]) {
    const reads = [];
    assert.throws(() => authorize(path => {
      reads.push(path);
      return path === 'user' ? owner : { ...base, ...patch };
    }), /denied/);
    assert.deepEqual(reads, ['user', 'repositories/1498575025']);
  }
});

import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test('linked installation reaches the CLI and fails closed without gh', t => {
  const folder = mkdtempSync(join(tmpdir(), 'linked-install-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const source = fileURLToPath(new URL('../skills/premium-web/', import.meta.url));
  const link = join(folder, 'premium-web');
  symlinkSync(source, link, process.platform === 'win32' ? 'junction' : 'dir');
  const result = spawnSync(process.execPath, [join(link, 'scripts', 'open.mjs')], {
    cwd: folder, env: { PATH: folder }, encoding: 'utf8',
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /GitHub CLI/);
  assert.equal(result.stdout, '');
});
