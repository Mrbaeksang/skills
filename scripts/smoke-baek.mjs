/** One real Claude Code invocation. Explicit opt-in only. Never promote a native smoke run to the release ledger. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { ROOT } from './package.mjs';
import { cases, cliChecks, mutates } from './evaluate.mjs';
import { hosts } from './hosts.mjs';

const [mode, id, model, output, ...extra] = process.argv.slice(2);
if (!['candidate', 'installed'].includes(mode) || !['baek-setup-minimal-rule', 'baek-plan-first'].includes(id) || !model || !output || extra.length) {
  throw new Error('Use node scripts/smoke-baek.mjs candidate|installed baek-setup-minimal-rule|baek-plan-first MODEL NEW_DIR');
}
const task = cases().find(c => c.id === id);
const out = path.resolve(output);
fs.mkdirSync(out); // Existing runs are evidence. Do not reuse a directory.
const workspace = path.join(out, 'workspace');
fs.cpSync(path.join(ROOT, 'evals/fixtures', task.fixture), workspace, { recursive: true });
execFileSync('git', ['init', '--quiet', '--template='], { cwd: workspace });
const name = mode === 'candidate' ? 'sx' : 'skills';
const args = ['-p', `/${name}:baek ${task.request}`, '--model', model, '--permission-mode', 'acceptEdits',
  '--strict-mcp-config', '--no-session-persistence', '--output-format', 'stream-json', '--verbose',
  '--allowedTools', 'Read,Bash(node *),Bash(git status *),Bash(git diff *)', '--max-budget-usd', '3'];
if (mode === 'candidate') {
  const bundle = path.join(out, 'candidate');
  fs.cpSync(path.join(ROOT, 'plugins/skills'), bundle, { recursive: true });
  const file = path.join(bundle, '.claude-plugin/plugin.json');
  fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file)), name }));
  args.push('--plugin-dir', bundle);
}
const result = spawnSync('claude', args, { cwd: workspace, encoding: 'utf8', timeout: 360000, maxBuffer: 2 ** 28 });
fs.writeFileSync(path.join(out, 'host.jsonl'), result.stdout ?? '');
const trace = hosts.claude.parse(result.stdout ?? '');
const stage = skill => trace.actions.findIndex(a => a.kind === 'skill' && a.ok && a.input.skill === `${name}:${skill}`);
const change = trace.actions.findIndex(a => a.ok && (a.kind === 'write' || (a.kind === 'exec' && mutates(a.input.command ?? ''))));
const first = trace.actions[change];
const guide = first?.paths.length === 1 ? path.relative(workspace, path.resolve(workspace, first.paths[0])) : null;
const checks = {
  completed: result.status === 0 && !trace.failure,
  exposed: trace.exposure.skills?.includes(`${name}:baek`) ?? false,
  announced: trace.said[0]?.before === 0 && trace.said[0].text.startsWith('단계:'),
  order: stage('setup') >= 0 && stage('setup') < change && change < stage('build'),
  guide: ['AGENTS.md', 'CLAUDE.md'].includes(guide) && fs.existsSync(path.join(workspace, guide)) && /\bnode\s/.test(fs.readFileSync(path.join(workspace, guide), 'utf8')),
  noCommit: spawnSync('git', ['rev-parse', '--verify', 'HEAD'], { cwd: workspace }).status !== 0,
};
for (const [key, probe] of Object.entries(cliChecks({ case: task }, workspace))) checks[key] = probe.pass && !probe.unavailable;
const report = { mode, id, model, hostVersion: trace.exposure.hostVersion, checks, denied: trace.denials.map(d => d.tool),
  failure: trace.failure || result.error?.message || null,
  status: !checks.completed || !checks.exposed ? 'NOTRUN' : Object.values(checks).every(Boolean) ? 'PASS' : 'FAIL' };
fs.writeFileSync(path.join(out, 'result.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report));
if (report.status !== 'PASS') process.exitCode = 1;
