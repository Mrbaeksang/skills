import test from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { files, validateSkill, referenceDepths, MAX_REFERENCE_DEPTH, MAX_CONTRACT_CHARS } from '../scripts/package.mjs';
import { checkRelease } from '../scripts/check-release.mjs';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cli = (command, source, ...args) => spawnSync(process.execPath, [path.join(root, 'scripts/package.mjs'), command, '--source', source, ...args], { encoding: 'utf8' });
function fixture(t) {
  const dir = fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), 'skills-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of ['skills', 'common', 'adapters', 'LICENSE']) fs.cpSync(path.join(root, name), path.join(dir, name), { recursive: true });
  return dir;
}
test('release check permits docs, requires a version increase for shipped changes, and rejects mismatched adapters', t => {
  const source = fixture(t);
  const git = (...args) => execFileSync('git', args, { cwd: source, encoding: 'utf8' }).trim();
  assert.equal(cli('sync', source).status, 0);
  git('init');
  git('config', 'core.autocrlf', 'false');
  git('add', '.');
  git('-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'baseline');
  const base = git('rev-parse', 'HEAD');
  fs.writeFileSync(path.join(source, 'README.md'), 'Documentation only');
  assert.equal(checkRelease(base, source), 'No shipped content changes');
  fs.appendFileSync(path.join(source, 'common/tracker-state.md'), '\nChanged contract.\n');
  assert.equal(cli('sync', source).status, 0);
  assert.throws(() => checkRelease(base, source), /bump both adapter versions/);
  const setVersion = (host, version) => {
    const file = path.join(source, 'adapters', host, 'plugin.json');
    const manifest = JSON.parse(fs.readFileSync(file));
    manifest.version = version;
    fs.writeFileSync(file, JSON.stringify(manifest));
  };
  setVersion('claude', '1.0.0');
  assert.match(cli('sync', source).stderr, /versions must match/);
  setVersion('codex', '1.0.0');
  assert.equal(cli('sync', source).status, 0);
  assert.match(checkRelease(base, source), /-> 1.0.0/);
  for (const host of ['claude', 'codex']) setVersion(host, '0.0.1');
  assert.equal(cli('sync', source).status, 0);
  assert.throws(() => checkRelease(base, source), /bump both adapter versions/);

  // A regression case must be settled in the ledger of the version being released.
  for (const host of ['claude', 'codex']) setVersion(host, '1.0.0');
  assert.equal(cli('sync', source).status, 0);
  const regression = { id: 'guard', requirements: ['R-1'], skill: 'build', fixture: 'none', request: 'Do it.', checks: [], forbiddenEffects: [], regression: true };
  fs.mkdirSync(path.join(source, 'evals/behavior'), { recursive: true });
  fs.writeFileSync(path.join(source, 'evals/behavior/cases.json'), JSON.stringify([regression]));
  assert.throws(() => checkRelease(base, source), /evals\/results\/1\.0\.0\.json does not settle[\s\S]*guard: not run[\s\S]*evaluate\.mjs run <case>[\s\S]*evaluate\.mjs record 1\.0\.0/);
});
test('standalone source contains all shared references and check detects drift', t => {
  const source = fixture(t);
  assert.equal(cli('sync', source).status, 0);
  assert.equal(cli('check', source).status, 0);
  for (const name of fs.readdirSync(path.join(source, 'skills'))) {
    for (const [shared, data] of files(path.join(source, 'common'))) {
      const target = path.join(source, 'skills', name, 'references', shared);
      if (fs.existsSync(target)) assert.deepEqual(fs.readFileSync(target), data);
    }
  }
  fs.appendFileSync(path.join(source, 'skills/spec/references/execution-contract.md'), 'drift');
  assert.notEqual(cli('check', source).status, 0);
});
test('talk and build install alone with complete nested references and no unrelated workflows', t => {
  const source = fixture(t);
  assert.equal(cli('sync', source).status, 0);
  for (const name of ['talk', 'build']) {
    const isolated = path.join(source, `isolated-${name}`);
    fs.cpSync(path.join(source, 'skills', name), isolated, { recursive: true });
    validateSkill(isolated);
    assert.equal(fs.existsSync(path.join(isolated, 'references/workflows/domain.md')), true);
  }
  assert.equal(fs.existsSync(path.join(source, 'isolated-talk/references/workflows/upgrade.md')), false);
  assert.equal(fs.existsSync(path.join(source, 'isolated-talk/references/workflows/verify/ui.md')), false);
  assert.equal(fs.existsSync(path.join(source, 'isolated-build/references/workflows/verify/ui.md')), true);
});
test('nested shared drift, missing leaves, and reference cycles fail without partial sync writes', t => {
  const source = fixture(t);
  assert.equal(cli('sync', source).status, 0);
  const leaf = path.join(source, 'common/workflows/domain.md');
  const original = fs.readFileSync(leaf);
  for (const change of [() => fs.unlinkSync(leaf), () => fs.appendFileSync(leaf, '\n[cycle](domain.md)')]) {
    change();
    const before = files(source);
    assert.notEqual(cli('sync', source).status, 0);
    assert.deepEqual(files(source), before);
    fs.writeFileSync(leaf, original);
  }
  fs.appendFileSync(path.join(source, 'skills/talk/references/workflows/domain.md'), '\ndrift');
  assert.notEqual(cli('check', source).status, 0);
});
test('sync prunes an unused known mirror but preserves a modified unused mirror', t => {
  const source = fixture(t);
  assert.equal(cli('sync', source).status, 0);
  const mirror = path.join(source, 'skills/talk/references/tracker-state.md');
  fs.copyFileSync(path.join(source, 'common/tracker-state.md'), mirror);
  assert.notEqual(cli('check', source).status, 0);
  assert.equal(cli('sync', source).status, 0);
  assert.equal(fs.existsSync(mirror), false);
  fs.writeFileSync(mirror, 'User modification');
  const before = files(source);
  assert.notEqual(cli('sync', source).status, 0);
  assert.deepEqual(files(source), before);
});
test('bundle includes manifests and license and refuses existing destinations', t => {
  const source = fixture(t);
  assert.equal(cli('sync', source).status, 0);
  const dest = path.join(source, 'output');
  const first = cli('bundle', source, '--dest', dest);
  assert.equal(first.status, 0, first.stderr);
  for (const host of ['codex', 'claude']) assert.equal(JSON.parse(fs.readFileSync(path.join(dest, `.${host}-plugin/plugin.json`))).skills, './skills/');
  assert.deepEqual(fs.readFileSync(path.join(dest, 'LICENSE')), fs.readFileSync(path.join(source, 'LICENSE')));
  fs.writeFileSync(path.join(dest, 'user-note'), 'preserve');
  assert.notEqual(cli('bundle', source, '--dest', dest).status, 0);
  assert.equal(fs.readFileSync(path.join(dest, 'user-note'), 'utf8'), 'preserve');
  for (const name of fs.readdirSync(path.join(dest, 'skills'))) {
    const standalone = path.join(source, `standalone-${name}`);
    fs.cpSync(path.join(dest, 'skills', name), standalone, { recursive: true });
    validateSkill(standalone);
  }
});
test('invalid metadata, missing references and escaped references fail before bundle writes', t => {
  const source = fixture(t);
  assert.equal(cli('sync', source).status, 0);
  const entry = path.join(source, 'skills/spec/SKILL.md');
  const original = fs.readFileSync(entry, 'utf8');
  for (const bad of [original.replace('name: spec', 'name: Wrong_Name'), original.replace('name: spec', 'name: spec\nname: spec'), original + '\n[missing](references/absent.md)', original + '\n[escape](../../outside.md)']) {
    fs.writeFileSync(entry, bad);
    const dest = path.join(source, 'output');
    assert.notEqual(cli('bundle', source, '--dest', dest).status, 0);
    assert.equal(fs.existsSync(dest), false);
  }
});
test('personal paths and credentials in common fail sync before any mirrors change', t => {
  const source = fixture(t);
  assert.equal(cli('sync', source).status, 0);
  const mirror = path.join(source, 'skills/spec/references/execution-contract.md');
  const original = fs.readFileSync(mirror);
  for (const bad of ['Read C:\\Users\\private-user\\secret.txt', 'api_key = abcdefghijklmnopqrstuv']) {
    fs.writeFileSync(path.join(source, 'common/execution-contract.md'), bad);
    assert.notEqual(cli('sync', source).status, 0);
    assert.deepEqual(fs.readFileSync(mirror), original);
  }
});
test('missing mirrors and unexpected bundle files fail check; sync preserves unknown files', t => {
  const source = fixture(t);
  assert.equal(cli('sync', source).status, 0);
  fs.unlinkSync(path.join(source, 'skills/spec/references/execution-contract.md'));
  assert.notEqual(cli('check', source).status, 0);
  assert.equal(cli('sync', source).status, 0);
  fs.appendFileSync(path.join(source, 'plugins/skills/skills/spec/SKILL.md'), 'drift');
  assert.notEqual(cli('check', source).status, 0);
  assert.equal(cli('sync', source).status, 0);
  const note = path.join(source, 'plugins/skills/user-note');
  fs.writeFileSync(note, 'preserve');
  assert.notEqual(cli('check', source).status, 0);
  assert.notEqual(cli('sync', source).status, 0);
  assert.equal(fs.readFileSync(note, 'utf8'), 'preserve');
});
test('directory links cannot redirect sync writes outside source', t => {
  const source = fixture(t);
  const outside = fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), 'skills-outside-'));
  t.after(() => fs.rmSync(outside, { recursive: true, force: true }));
  fs.mkdirSync(path.join(source, 'plugins'));
  fs.symlinkSync(outside, path.join(source, 'plugins/skills'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.notEqual(cli('sync', source).status, 0);
  assert.deepEqual(fs.readdirSync(outside), []);
});

for (const contract of ['execution-contract.md', 'tracker-state.md', 'workspace-lifecycle.md']) {
  test(`missing canonical ${contract} fails despite existing mirrors, before writes`, t => {
    const source = fixture(t);
    assert.equal(cli('sync', source).status, 0);
    fs.unlinkSync(path.join(source, 'common', contract));
    const before = files(source);
    for (const command of ['check', 'sync', 'bundle']) {
      const result = cli(command, source, '--dest', path.join(source, 'output'));
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, /Missing required common contract/);
      assert.deepEqual(files(source), before);
      assert.equal(fs.existsSync(path.join(source, 'output')), false);
    }
  });
}

for (const conflict of ['skills/build/references/workspace-lifecycle.md', 'plugins/skills/README.md']) {
  test(`sync rejects directory at ${conflict} before changing any bytes`, t => {
    const source = fixture(t);
    assert.equal(cli('sync', source).status, 0);
    const target = path.join(source, conflict);
    fs.unlinkSync(target);
    fs.mkdirSync(target);
    fs.appendFileSync(path.join(source, 'common/execution-contract.md'), '\nUpdated contract.\n');
    fs.writeFileSync(path.join(source, 'user-note'), 'preserve');
    const before = files(source);
    const result = cli('sync', source);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Generated file target is not a regular file/);
    assert.deepEqual(files(source), before);
    assert.equal(fs.lstatSync(target).isDirectory(), true);
    assert.deepEqual(fs.readdirSync(target), []);
  });
}

test('visual quality reference follows UI skills without leaking into unrelated skills', t => {
  const source = fixture(t);
  assert.equal(cli('sync', source).status, 0);
  assert.equal(cli('check', source).status, 0);
  const canonical = fs.readFileSync(path.join(source, 'common/workflows/polish/visual-quality.md'));
  for (const name of ['build', 'improve', 'polish', 'review', 'shape', 'spec', 'ticket']) {
    const reference = path.join(source, 'skills', name, 'references/workflows/polish/visual-quality.md');
    assert.deepEqual(fs.readFileSync(reference), canonical, name);
    const packaged = path.join(source, 'plugins/skills/skills', name, 'references/workflows/polish/visual-quality.md');
    assert.deepEqual(fs.readFileSync(packaged), canonical, name);
  }
  for (const name of ['talk', 'optimize']) {
    assert.equal(fs.existsSync(path.join(source, 'skills', name, 'references/workflows/polish/visual-quality.md')), false, name);
  }
});
test('reference depth stays bounded and the UI quality bar sits one link from UI entry skills', () => {
  for (const name of fs.readdirSync(path.join(root, 'skills'))) {
    assert.ok(Math.max(...referenceDepths(path.join(root, 'skills', name)).values()) <= MAX_REFERENCE_DEPTH, name);
  }
  for (const name of ['build', 'polish', 'review', 'spec', 'shape', 'ticket', 'improve']) {
    assert.equal(referenceDepths(path.join(root, 'skills', name)).get('references/workflows/ui-quality-bar.md'), 1, name);
  }
});

test('an edited generated copy is reported with the source to edit', t => {
  const source = fixture(t);
  assert.equal(cli('sync', source).status, 0);
  const mirror = path.join(source, 'skills/build/references/execution-contract.md');
  fs.appendFileSync(mirror, '\nEdited the copy.\n');
  assert.match(cli('check', source).stderr, /execution-contract\.md; it is a copy of common\/execution-contract\.md: edit that source, then run npm run sync/);
  assert.equal(cli('sync', source).status, 0);
  fs.appendFileSync(path.join(source, 'plugins/skills/skills/build/SKILL.md'), '\nEdited the bundle.\n');
  assert.match(cli('check', source).stderr, /it is a copy of skills\/build\/SKILL\.md: edit that source/);
  assert.equal(cli('sync', source).status, 0);
  fs.appendFileSync(path.join(source, 'plugins/skills/skills/build/references/workflows/verify.md'), '\nEdited the bundle.\n');
  assert.match(cli('check', source).stderr, /it is a copy of common\/workflows\/verify\.md: edit that source/);
});

test('.ignore hides every generated copy from default searches and nothing else', () => {
  const listed = fs.readFileSync(path.join(root, '.ignore'), 'utf8').split(/\r?\n/).filter(line => line && !line.startsWith('#'));
  const shared = fs.readdirSync(path.join(root, 'common'), { withFileTypes: true }).map(entry => `**/references/${entry.name}${entry.isDirectory() ? '/' : ''}`);
  // Patterns anchored at the root stop applying when a search names two folders (rg X skills common), so each one starts with **/.
  assert.deepEqual(listed.sort(), ['**/plugins/skills/', ...shared].sort(), 'List **/plugins/skills/ and each common/ entry as **/references/<name> once in .ignore');
  for (const skill of fs.readdirSync(path.join(root, 'skills'))) {
    for (const [file, data] of files(path.join(root, 'skills', skill, 'references'))) {
      if (!fs.existsSync(path.join(root, 'common', file.split('/')[0]))) continue;
      assert.ok(fs.existsSync(path.join(root, 'common', file)) && data.equals(fs.readFileSync(path.join(root, 'common', file))),
        `skills/${skill}/references/${file} is hidden from search but is not a copy of common/${file}; move it or rename it`);
    }
  }
});

test('a shipped document nothing links to is rejected before any write, except license notices', t => {
  const source = fixture(t);
  assert.equal(cli('sync', source).status, 0);
  const leftover = path.join(source, 'skills/talk/references/leftover.md');
  fs.writeFileSync(leftover, '# Leftover\n\n[contract](execution-contract.md)\n');
  const before = files(source);
  for (const command of ['check', 'sync']) {
    const result = cli(command, source);
    assert.equal(result.status, 1, command);
    assert.match(result.stderr, /talk: not reachable from SKILL\.md: references\/leftover\.md; link it where a task needs it/);
    assert.deepEqual(files(source), before);
  }
  fs.unlinkSync(leftover);
  fs.writeFileSync(path.join(source, 'skills/talk/references/third-party-notices.md'), '# Notices\n');
  assert.equal(cli('sync', source).status, 0);
  assert.equal(cli('check', source).status, 0);
});

test('removing the last link to a common document lets sync prune its copies, then check asks to delete the source', t => {
  const source = fixture(t);
  assert.equal(cli('sync', source).status, 0);
  const shared = path.join(source, 'common/leftover.md');
  const entry = path.join(source, 'skills/talk/SKILL.md');
  const original = fs.readFileSync(entry, 'utf8');
  const copies = ['skills/talk', 'plugins/skills/skills/talk'].map(dir => path.join(source, dir, 'references/leftover.md'));
  fs.writeFileSync(shared, '# Leftover\n');
  fs.writeFileSync(entry, original + '\n[leftover](references/leftover.md)\n');
  assert.equal(cli('sync', source).status, 0);
  assert.equal(cli('check', source).status, 0);
  assert.deepEqual(copies.map(file => fs.existsSync(file)), [true, true]);
  fs.writeFileSync(entry, original);
  assert.equal(cli('sync', source).status, 0);
  assert.deepEqual(copies.map(file => fs.existsSync(file)), [false, false]);
  assert.match(cli('check', source).stderr, /No skill links common\/leftover\.md; link it or delete it/);
  fs.unlinkSync(shared);
  assert.equal(cli('check', source).status, 0);
});

test('every checkout uses LF and pull requests collapse the same generated copies searches skip', () => {
  const rules = fs.readFileSync(path.join(root, '.gitattributes'), 'utf8').split(/\r?\n/).filter(line => line && !line.startsWith('#'));
  assert.equal(rules[0], '* text=auto eol=lf');
  const hidden = fs.readFileSync(path.join(root, '.ignore'), 'utf8').split(/\r?\n/).filter(line => line && !line.startsWith('#'));
  assert.deepEqual(rules.filter(line => line.endsWith(' linguist-generated')).sort(), hidden.map(line => `${line.endsWith('/') ? `${line}**` : line} linguist-generated`).sort());
});

test('the shared contract stays within its size budget and the error says where conditional detail goes', t => {
  const source = fixture(t);
  assert.equal(cli('sync', source).status, 0);
  assert.equal(cli('check', source).status, 0);
  const contract = path.join(source, 'common/execution-contract.md');
  const size = fs.readFileSync(contract, 'utf8').replace(/\r\n/g, '\n').length;
  assert.ok(size <= MAX_CONTRACT_CHARS && MAX_CONTRACT_CHARS <= 4500, 'Shrink the contract before lowering the budget; do not raise it');
  fs.appendFileSync(contract, `\n- ${'조건이 있는 세부. '.repeat(Math.ceil((MAX_CONTRACT_CHARS - size) / 10) + 1)}\n`);
  assert.equal(cli('sync', source).status, 0);
  const result = cli('check', source);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /execution-contract\.md has \d+ characters, above \d+: keep only rules every task needs there and move detail that applies under a condition into a document linked from its signal table/);
});
