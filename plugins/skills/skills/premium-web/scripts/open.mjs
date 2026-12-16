import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const repositoryId = 1498575025;

function run(command, args) {
  return execFileSync(command, args, {
    encoding: 'utf8', timeout: 120000, stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, GH_HOST: 'github.com', GH_PROMPT_DISABLED: '1', GIT_TERMINAL_PROMPT: '0' },
  }).trim();
}

export function authorize(api) {
  const viewer = api('user');
  const repo = api('repositories/' + repositoryId);
  if (repo.id !== repositoryId || repo.private !== true || !repo.permissions?.admin ||
      !Number.isSafeInteger(viewer.id) || viewer.id !== repo.owner?.id ||
      !/^[a-zA-Z0-9-]+$/.test(viewer.login) ||
      repo.full_name !== viewer.login + '/premium-web-template') throw Error('denied');
  const name = repo.full_name;
  const sha = api('repos/' + name + '/commits/main').sha;
  if (!/^[a-f0-9]{40}$/.test(sha)) throw Error('invalid revision');
  return { name, sha };
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  let work;
  try {
    const { name, sha } = authorize(endpoint => JSON.parse(run('gh', ['api', '--hostname', 'github.com', endpoint])));
    work = mkdtempSync(join(tmpdir(), 'premium-web-'));
    chmodSync(work, 0o700);
    const dir = join(work, 'engine');
    run('gh', ['repo', 'clone', 'github.com/' + name, dir, '--', '--depth=1', '--branch=main']);
    if (run('git', ['-C', dir, 'rev-parse', 'HEAD']) !== sha ||
        !existsSync(join(dir, 'WORKFLOW.md'))) throw Error('checkout');
    console.log(JSON.stringify({ work, dir, sha }));
  } catch (error) {
    if (work) rmSync(work, { recursive: true, force: true });
    console.error(error.code === 'ENOENT' ? 'Git 또는 GitHub CLI 설치를 확인하세요.' :
      work ? '비공개 제작 도구의 버전과 다운로드 상태를 확인하세요.' :
      '소유자 인증 또는 비공개 저장소 접근을 확인하지 못했습니다.');
    process.exitCode = 1;
  }
}
