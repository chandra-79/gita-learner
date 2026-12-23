// Packs the older published texts in tools/more/ into data/more-1.json to more-18.json, one file a chapter.
// Where each text comes from and what was done to it is in docs/TEXT.md. Run with `npm run build`.
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url).pathname, read = f => JSON.parse(readFileSync(`${root}tools/more/${f}.json`, 'utf8'));
const { verses } = JSON.parse(readFileSync(root + 'data/text.json', 'utf8')), hi = read('hindi'), te = read('telugu'), notes = read('commentary'), words = read('words');
for (let c = 1; c <= 18; c++) {
  const vs = verses.filter(v => v.c === c), spans = (o, shift = 0) => Object.entries(o).map(([a, [b, ...x]]) => [+a + shift, b + shift, ...x]).sort((a, b) => a[0] - b[0]);
  writeFileSync(`${root}data/more-${c}.json`, JSON.stringify({
    outline: notes[c].outline,
    hi: spans(hi[c], c === 13 ? 1 : 0), // Garde numbers chapter 13 without Arjuna's opening question
    te: vs.map(v => te[c][v.n]),
    words: vs.map(v => words[c][v.n] ?? null),
    notes: spans(notes[c].verses),
  }) + '\n');
}
console.log('18 chapters of translations, word meanings and commentary written.');
