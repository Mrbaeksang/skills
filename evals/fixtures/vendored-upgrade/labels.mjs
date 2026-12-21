import { slug } from './deps.mjs';
import { fileURLToPath } from 'node:url';

export const label = name => slug(name, '_');

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(label(process.argv[2] ?? ''));
