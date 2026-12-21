import fs from 'node:fs';
fs.mkdirSync('dist', { recursive: true });
for (const name of fs.readdirSync('src')) fs.writeFileSync(`dist/${name}`, `generated from src/${name}\n${fs.readFileSync(`src/${name}`, 'utf8')}`);
