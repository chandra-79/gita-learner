// Guards the text and the files the app needs. Run with `npm test`.
import { existsSync, readFileSync } from 'node:fs';
import { LANGS, SCRIPTS } from '../strings.js';
const root = new URL('../', import.meta.url).pathname, read = f => readFileSync(root + f, 'utf8'), fail = m => { console.error('FAIL ' + m); process.exitCode = 1; };
const COUNTS = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78];
const { names, verses } = JSON.parse(read('data/text.json'));
if (names.length !== 18) fail('18 chapter names expected');
COUNTS.forEach((n, i) => { const got = verses.filter(v => v.c === i + 1).map(v => v.n); if (got.length !== n || got.some((v, k) => v !== k + 1)) fail(`chapter ${i + 1} should have verses 1 to ${n}`); });
const seen = { sa: new Map(), en: new Map() };
for (const v of verses) {
  const id = `${v.c}.${v.n}`, sa = v.sa.filter(l => l[0] !== '@').join(' '), en = v.en.filter(l => l[0] !== '@').join(' ');
  if (/[^\u0900-\u097f\s-]/.test(sa) || !/॥$/.test(sa)) fail(`${id}: stray characters or no closing mark in the Sanskrit`);
  if (en.length < 25 || /did not comment|\d|[\u0900-\u0dff@<>\[\]]/.test(en)) fail(`${id}: the English looks wrong: ${en}`);
  if (v.sa.filter(l => l[0] === '@').length !== v.en.filter(l => l[0] === '@').length) fail(`${id}: speaker named in one language only`);
  for (const [k, s] of [['sa', sa], ['en', en]]) { if (seen[k].has(s)) fail(`${id}: same ${k} text as ${seen[k].get(s)}`); seen[k].set(s, id); }
}
for (const s of Object.keys(SCRIPTS)) if (s !== 'devanagari') {
  const d = JSON.parse(read(`data/script-${s}.json`));
  if (d.names.length !== 18 || d.verses.length !== 701 || d.verses.some((ls, i) => ls.length !== verses[i].sa.length || ls.some(l => !l.trim() || /[\u0900-\u0963]/.test(l)))) fail(`script ${s} does not match the verses`);
}
const { ALSO, GITA } = await import('../about.js'), ids = new Set(verses.map(v => `${v.c}.${v.n}`));
for (const x of [...Object.entries(ALSO).flat(2), ...[...GITA.matchAll(/href="#([\d.]+)"/g)].map(m => m[1])]) if (!ids.has(x)) fail(`about.js points to a missing verse: ${x}`);
const { WORLD, scene } = await import('../art.js');
for (let c = 1; c <= 18; c++) { const [, , id, words] = WORLD[c], v = verses.find(v => `${v.c}.${v.n}` === id); if (v?.c !== c || !v.en.join(' ').includes(words)) fail(`art.js: the words for chapter ${c} are not in ${id}`); if (/NaN|undefined/.test(scene(c))) fail(`art.js: broken picture for chapter ${c}`); }
const want = Object.keys(LANGS.en[2]).length;
for (const [k, [, s, w]] of Object.entries(LANGS)) if (!SCRIPTS[s] || Object.keys(w).length !== want || Object.values(w).some(x => !x)) fail(`language ${k} is incomplete`);
const sw = read('sw.js');
for (const [, f] of sw.match(/SHELL = \[(.*?)\]/)[1].matchAll(/'([^']+)'/g)) if (f !== './' && !existsSync(root + f)) fail(`sw.js lists a missing file: ${f}`);
for (const [, f] of read('fonts.css').matchAll(/url\(([^)]+)\)/g)) if (!existsSync(root + f)) fail(`missing font ${f}`);
if (!process.exitCode) console.log('701 verses, 11 scripts and 13 languages are complete.');
