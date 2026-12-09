import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'data', 'free-exercise-db.json');
const BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main';

mkdirSync(dirname(OUT), { recursive: true });
const res = await fetch(`${BASE}/dist/exercises.json`);
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const list = await res.json();
writeFileSync(OUT, JSON.stringify(list));
console.log('exercises:', list.length);

const lic = await fetch(`${BASE}/LICENSE`).then((r) => r.text()).catch(() => '');
console.log('LICENSE head:', lic.slice(0, 160).replace(/\s+/g, ' '));
