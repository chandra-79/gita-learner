// Guards the text and the files the app needs. Run with `npm test`.
import { existsSync, readFileSync } from 'node:fs';
import { LANGS, SCRIPTS } from '../strings.js';
const root = new URL('../', import.meta.url).pathname, read = f => readFileSync(root + f, 'utf8'), fail = m => { console.error('FAIL ' + m); process.exitCode = 1; };
const release = JSON.parse(read('package.json')).version; if (!read('sw.js').includes(`'gita-${release}'`) || !read('app.js').includes(`RELEASE = '${release}'`)) fail('sw.js, app.js and package.json name different versions');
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
  if (d.verses.flat().some(l => /[~.]|(॥|\|\|) *(॥|\|\|)/.test(l))) fail(`${s}: a sign that belongs to the conversion was left in a verse`);
  if (d.names.length !== 18 || d.verses.length !== 701 || d.verses.some((ls, i) => ls.length !== verses[i].sa.length || ls.some(l => !l.trim() || /[\u0900-\u0963]/.test(l)))) fail(`script ${s} does not match the verses`);
}
for (let c = 1; c <= 18; c++) {
  const m = JSON.parse(read(`data/more-${c}.json`)), n = COUNTS[c - 1], bad = s => typeof s !== 'string' || !s.trim() || /undefined|[<>\u0001]/.test(s);
  if (m.te.length !== n || m.words.length !== n || !m.outline.length) fail(`more-${c}: verses are missing`);
  if (m.ta.length !== n || m.ta.some(ls => !ls.length || ls.some(l => bad(l) || /[\u0900-\u097f]/.test(l)))) fail(`more-${c}: Tamil`);
  m.te.forEach((ls, i) => { if (ls.length !== 4 || ls.some(l => bad(l) || /[\u0900-\u0963A-Za-z]/.test(l))) fail(`${c}.${i + 1}: Telugu`); });
  m.words.forEach((ws, i) => { if (ws.length < 3 || ws.some(([d, r, g]) => /[^\u0900-\u097f]/.test(d) || bad(r) || bad(g) || /[^A-Za-z ,'"()-]/.test(g))) fail(`${c}.${i + 1}: word meanings`); });
  let at = 0; for (const [a, b, t] of m.hi) { if (a <= at || b < a || b > n || bad(t) || /[A-Za-z]/.test(t)) fail(`${c}.${a}: Hindi`); at = b; }
  at = 0; for (const [a, b, ps] of m.notes) { if (a <= at || b < a || b > n || !ps.length || ps.some(([k, t]) => !/^[hp]$/.test(k) || bad(t))) fail(`${c}.${a}: commentary`); at = b; }
}
const { ALSO, GITA } = await import('../about.js'), ids = new Set(verses.map(v => `${v.c}.${v.n}`));
for (const x of [...Object.entries(ALSO).flat(2), ...[...GITA.matchAll(/href="#([\d.]+)"/g)].map(m => m[1])]) if (!ids.has(x)) fail(`about.js points to a missing verse: ${x}`);
// The Explore pages: every verse they point to is there, and Shankara's words are the ones in the commentary.
const deep = JSON.parse(read('data/deep.json')), words = JSON.parse(read('data/words.json')), poem = JSON.parse(read('data/poem.json')), real = (list, who) => list.forEach(x => { if (!ids.has(x)) fail(`${who} points to a missing verse: ${x}`); });
real([...Object.keys(deep.teachers), ...Object.keys(deep.upanishads), ...Object.keys(deep.echoes), ...Object.values(deep.echoes).flat().flatMap(x => x[1]), ...Object.values(deep.names).flat().flatMap(x => x[3]), ...Object.values(deep.people).flat().flatMap(x => /^\d/.test(x[2]) ? x[2].split(' ') : [x]), ...Object.values(words).flatMap(x => x[2])], 'Explore');
for (const [id, [, said]] of Object.entries(deep.teachers)) {
  const [c, n] = id.split('.'), notes = JSON.parse(read(`data/more-${c}.json`)).notes.find(([a, b]) => a <= n && n <= b)[2].map(x => x[1]).join(' ').replace(/[^a-z]/gi, '').toLowerCase();
  for (const q of said.shankara.flatMap(x => x.split('…'))) if (!notes.includes(q.replace(/[^a-z]/gi, '').toLowerCase())) fail(`${id}: Shankara's words are not in the commentary: ${q}`);
  if (Object.values(said).some(x => !x?.length || x.some(q => !q.trim()))) fail(`${id}: a teacher is missing`);
}
if (Object.values(deep.names).flat().some(x => !x[3].length)) fail('a name has no verses');
if (deep.history.some(x => x.length !== 5 || !x[4].startsWith('https://'))) fail('history: a source is missing');
if (poem.length !== 18 || poem.some(ls => ls.length < 40 || ls.some(l => !l.trim() || /[<>\d]/.test(l)))) fail('the poem is incomplete');
const { beat, isLong } = await import('../explore.js'), roman = JSON.parse(read('data/script-roman.json')).verses;
roman.forEach((ls, i) => { const q = ls.filter(l => l[0] !== '@').flatMap(beat), n = isLong(ls) ? 11 : 8; if (q.some(x => x.length < n || x.length > n + 1)) fail(`${verses[i].c}.${verses[i].n}: the rhythm does not fit`); });
const { WORLD, scene } = await import('../art.js');
for (let c = 1; c <= 18; c++) { const [, , id, words] = WORLD[c], v = verses.find(v => `${v.c}.${v.n}` === id); if (v?.c !== c || !v.en.join(' ').includes(words)) fail(`art.js: the words for chapter ${c} are not in ${id}`); if (/NaN|undefined/.test(scene(c))) fail(`art.js: broken picture for chapter ${c}`); }
const want = Object.keys(LANGS.en[2]).length;
for (const [k, [, s, w]] of Object.entries(LANGS)) if (!SCRIPTS[s] || Object.keys(w).length !== want || Object.values(w).some(x => !x)) fail(`language ${k} is incomplete`);
const sw = read('sw.js');
for (const [, f] of sw.match(/SHELL = \[(.*?)\]/)[1].matchAll(/'([^']+)'/g)) if (f !== './' && !existsSync(root + f)) fail(`sw.js lists a missing file: ${f}`);
for (const [, f] of read('fonts.css').matchAll(/url\(([^)]+)\)/g)) if (!existsSync(root + f)) fail(`missing font ${f}`);
if (!process.exitCode) console.log('701 verses, 11 scripts and 13 languages are complete.');
