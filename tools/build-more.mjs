// Packs the older published texts in tools/more/ into data/more-1.json to more-18.json, one file a chapter.
// Where each text comes from and what was done to it is in docs/TEXT.md. Run with `npm run build`.
import { readFileSync, writeFileSync } from 'node:fs';
import * as deep from './deep.mjs';
import { beat, isLong } from '../explore.js';
const root = new URL('../', import.meta.url).pathname, read = f => JSON.parse(readFileSync(`${root}tools/more/${f}.json`, 'utf8'));
const { verses } = JSON.parse(readFileSync(root + 'data/text.json', 'utf8')), hi = read('hindi'), te = read('telugu'), notes = read('commentary'), words = read('words'), ta = read('tamil');
for (let c = 1; c <= 18; c++) {
  const vs = verses.filter(v => v.c === c), spans = (o, shift = 0) => Object.entries(o).map(([a, [b, ...x]]) => [+a + shift, b + shift, ...x]).sort((a, b) => a[0] - b[0]);
  writeFileSync(`${root}data/more-${c}.json`, JSON.stringify({
    outline: notes[c].outline,
    hi: spans(hi[c], c === 13 ? 1 : 0), // Garde numbers chapter 13 without Arjuna's opening question
    te: vs.map(v => te[c][v.n]),
    ta: vs.map((v, i) => ta[c][i]),
    words: vs.map(v => words[c][v.n] ?? null),
    notes: spans(notes[c].verses),
  }) + '\n');
}

// Every different word: how it is written, what Besant and Das say it means, the verses it is in, and how often it comes.
const index = {}, id = v => `${v.c}.${v.n}`;
for (const v of verses) for (const [d, r, g] of words[v.c][v.n] ?? []) {
  const x = index[r] ??= [d, [], [], 0];
  x[3]++; if (!x[1].includes(g)) x[1].push(g); if (!x[2].includes(id(v))) x[2].push(id(v));
}
writeFileSync(root + 'data/words.json', JSON.stringify(index) + '\n');
writeFileSync(root + 'data/poem.json', JSON.stringify(Array.from({ length: 18 }, (_, c) => read('arnold')[c + 1])) + '\n');

// Quarters that come back word for word in another verse. Letters joined on at the edges are left out of the comparison.
const roman = JSON.parse(readFileSync(root + 'data/script-roman.json', 'utf8')).verses, quarter = {};
verses.forEach((v, i) => roman[i].filter(l => l[0] !== '@').flatMap(l => beat(l).map((q, k) => [q, k === 0 || beat(l)[0].at(-1).t.endsWith(' ')])).forEach(([q, clean]) => {
  const words = q.map(s => s.t).join(''), key = words.replace(/[ '-]/g, '').replace(/^[^aāiīuūṛeo]+/, '').replace(/[^aāiīuūṛeo]+$/, '');
  (quarter[key] ??= []).push([id(v), words.trim().replace(/ [^aāiīuūṛeo ]+$/, ''), clean]);
}));
const echoes = {};
for (const all of Object.values(quarter)) {
  const ids = [...new Set(all.map(x => x[0]))], [, words] = all.find(x => x[2]) ?? all[0];
  if (ids.length > 1) for (const a of ids) (echoes[a] ??= []).push([words, ids.filter(x => x !== a)]);
}
const names = Object.fromEntries(Object.entries(deep.NAMES).map(([k, list]) => [k, list.map(([d, r, g, find, not]) => [d, r, g, Object.entries(index).filter(([w]) => new RegExp(find).test(w)).flatMap(([, x]) => x[2]).filter((x, i, a) => x !== not && a.indexOf(x) === i).sort((a, b) => a.split('.')[0] - b.split('.')[0] || a.split('.')[1] - b.split('.')[1])])]));
const long = verses.filter((v, i) => isLong(roman[i])).map(id);
writeFileSync(root + 'data/deep.json', JSON.stringify({ books: deep.BOOKS, teachers: deep.TEACHERS, upanishads: deep.UPANISHADS, echoes, names, people: deep.PEOPLE, history: deep.HISTORY, long }) + '\n');
console.log(Object.keys(index).length, 'words,', Object.keys(echoes).length, 'verses with a repeated quarter,', long.length, 'in the longer metre');
console.log('18 chapters of translations, word meanings and commentary written.');
