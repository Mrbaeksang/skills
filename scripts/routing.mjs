/** Offline catalog screen. Runs no model and never reads conversation history. */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ROOT } from './package.mjs';
import { cases } from './evaluate.mjs';

const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const tasks = cases().filter(c => c.kind === 'routing')
  .sort((a, b) => digest(a.request).localeCompare(digest(b.request)));

export function prompt(source = ROOT) {
  const dir = path.join(source, 'skills');
  const catalog = fs.readdirSync(dir).sort().map(name => {
    const entry = fs.readFileSync(path.join(dir, name, 'SKILL.md'), 'utf8');
    const description = entry.match(/^description: (.+)$/m)?.[1];
    if (!description) throw new Error(`Missing description for ${name}`);
    return { name, description };
  });
  if (!catalog.length) throw new Error('Empty catalog');
  return {
    instruction: '각 요청을 독립적으로 분류한다. 아래 목록에서 첫 진입점 하나씩을 골라 요청 순서대로 이름만 JSON 배열로 답한다. 어떤 스킬도 필요 없는 요청에는 none이라고 답한다. 도구 사용과 작업 실행은 하지 않는다.',
    catalog, requests: tasks.map(c => c.request),
  };
}

export function score(answers, source = ROOT) {
  if (!Array.isArray(answers) || answers.length !== tasks.length ||
      answers.some(name => typeof name !== 'string' || !name.trim())) {
    throw new Error(`Expected ${tasks.length} non-empty skill names in order`);
  }
  const input = prompt(source);
  const misses = tasks.flatMap(({ id, skill }, i) =>
    skill === answers[i] && (skill === 'none' || input.catalog.some(c => c.name === skill))
      ? [] : [{ id, expected: skill, actual: answers[i] }]);
  return { casesHash: digest(tasks), catalogHash: digest(input.catalog),
    total: tasks.length, matched: tasks.length - misses.length, misses };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [mode, source, file, ...rest] = process.argv.slice(2);
  if (mode === 'prompt' && !file) console.log(JSON.stringify(prompt(source)));
  else if (mode === 'score' && file && !rest.length)
    console.log(JSON.stringify(score(JSON.parse(fs.readFileSync(file, 'utf8')), source), null, 2));
  else throw new Error('Use prompt [source] or score <source> <answers.json>');
}
