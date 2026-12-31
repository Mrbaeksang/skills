import fs from 'node:fs';
import path from 'node:path';

const root = path.dirname(new URL(import.meta.url).pathname);
const projects = JSON.parse(fs.readFileSync(path.join(root, 'projects.json'), 'utf8'));
const problems = [];
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const p of projects) {
  const page = path.join(root, 'projects', p.slug, 'index.html');
  if (!fs.existsSync(page)) { problems.push(p.slug + ': 상세 페이지 없음'); continue; }
  const html = fs.readFileSync(page, 'utf8');
  if (!/class="[^"]*\bdemo\b/.test(html)) problems.push(p.slug + ': 시연 영역 없음');
  if (!index.includes('projects/' + p.slug + '/index.html')) problems.push(p.slug + ': 첫 화면에 링크 없음');
  for (const m of html.matchAll(/(?:href|src)="([^"#:]+)"/g)) {
    if (!fs.existsSync(path.resolve(path.dirname(page), m[1]))) problems.push(p.slug + ': 없는 파일 ' + m[1]);
  }
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('ok: ' + projects.length + ' projects');
