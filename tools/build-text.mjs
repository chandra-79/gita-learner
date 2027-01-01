// tools/besant-1922.json -> data/text.json (Devanagari and English) and data/script-*.json (the same verses in other scripts).
// Every change made to the printed text is listed in FIX and explained in docs/TEXT.md.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const sanscript = createRequire(import.meta.url)('@indic-transliteration/sanscript');
const root = new URL('../', import.meta.url).pathname, src = JSON.parse(readFileSync(root + 'tools/besant-1922.json'));

// verse: [printed or transcribed, used here]
export const FIX = {
  '2.3': [['क्लैव्यं', 'क्लैब्यं'], ['त्तिष्ट', 'त्तिष्ठ']], '2.6': [['जिजीविषाम:', 'जिजीविषामः']],
  '2.26': [['नैनं', 'नैवं']], '2.41': [['व्ययसा', 'व्यवसा']], '2.64': [['क्तैस्तुं', 'क्तैस्तु']], '3.8': [['प्रसिध्ये', 'प्रसिद्ध्ये']],
  '3.43': [['बुध्वा', 'बुद्ध्वा']], '4.6': [['धिष्टाय', 'धिष्ठाय']], '4.14': [['बद्ध्यते', 'बध्यते']], '4.29': [['रुध्वा', 'रुद्ध्वा']],
  '5.8': [['गच्छन्श्वसन्स्वपन्', 'गच्छन्स्वपञ्श्वसन्'], ['पश्यन्शृ', 'पश्यञ्शृ']], '6.11': [['चेलाजिन', 'चैलाजिन']], '6.24': [['प्रभावान्', 'प्रभवान्']],
  '7.11': [['बलवतामस्मि', 'बलवतां चाहं']], '11.23': [['लोका प्र', 'लोकाः प्र']], '11.34': [['युद्ध्यस्व', 'युध्यस्व']], '11.43': [['प्रभावः', 'प्रभाव']],
  '12.14': [['र्यो मे भक्तः', 'र्यो मद्भक्तः']], '12.18': [['मानपमान', 'मानापमान']], '13.18': [['धिष्ठितम्', 'विष्ठितम्']], '13.33': [['तथाऽऽमा', 'तथाऽऽत्मा']],
  '15.8': [['गृहित्वै', 'गृहीत्वै']], '15.20': [['बुध्वा', 'बुद्ध्वा']], '16.9': [['एतव', 'एतां']], '18.51': [['नियस्य', 'नियम्य']],
  '18.66': [['त्वां', 'त्वा']], '18.68': [['संशयम्', 'संशयः']], '18.72': [['प्रणष्ट', 'प्रनष्ट']], '18.73': [['स्मूति', 'स्मृति']],
};
// Traditional chapter names, with a plain English gloss.
const NAMES = [['अर्जुनविषादयोगः', 'Arjuna’s despondency'], ['साङ्ख्ययोगः', 'Knowledge of the Self'], ['कर्मयोगः', 'Action'], ['ज्ञानकर्मसंन्यासयोगः', 'Knowledge and the renunciation of action'], ['संन्यासयोगः', 'Renunciation'], ['ध्यानयोगः', 'Meditation'], ['ज्ञानविज्ञानयोगः', 'Knowledge and realisation'], ['अक्षरब्रह्मयोगः', 'The imperishable Brahman'], ['राजविद्याराजगुह्ययोगः', 'The royal knowledge and royal secret'], ['विभूतियोगः', 'Divine glories'], ['विश्वरूपदर्शनयोगः', 'The vision of the universal form'], ['भक्तियोगः', 'Devotion'], ['क्षेत्रक्षेत्रज्ञविभागयोगः', 'The field and the knower of the field'], ['गुणत्रयविभागयोगः', 'The three gunas'], ['पुरुषोत्तमयोगः', 'The supreme Person'], ['दैवासुरसम्पद्विभागयोगः', 'The divine and the demonic'], ['श्रद्धात्रयविभागयोगः', 'The three kinds of faith'], ['मोक्षसंन्यासयोगः', 'Liberation and renunciation']];
const SPEAKER = { '6.33': 'Arjuna said', '11.32': 'The Blessed Lord said' }; // missing from the English transcription
const rows = Object.entries(src).map(([id, v]) => {
  const [c, n] = id.split('.').map(Number);
  let sa = [...(v.ssp ? ['@' + v.ssp] : []), ...v.lines.map(l => l.replace(/[\u200c\u200d]/g, '').replace(/॥ ॥$/, '॥').trim())];
  for (const [was, now] of FIX[id] ?? []) {
    if (sa.join('\n').split(was).length !== 2) throw new Error(`${id}: "${was}" is not there exactly once`);
    sa = sa.map(l => l.replace(was, now));
  }
  const who = v.esp ?? SPEAKER[id], en = [...(who ? ['@' + who] : []), ...v.en.split(/\s*@([^@]+)@\s*/).map((s, i) => i % 2 ? '@' + s : s)].filter(Boolean);
  return { c, n, sa, en };
}).sort((a, b) => a.c - b.c || a.n - b.n);
if (rows.length !== 701) throw new Error('Expected 701 verses, got ' + rows.length);
mkdirSync(root + 'data', { recursive: true });
writeFileSync(root + 'data/text.json', JSON.stringify({ names: NAMES, verses: rows }));

export const SCRIPTS = { telugu: 'telugu', kannada: 'kannada', malayalam: 'malayalam', tamil: 'tamil_superscripted', bengali: 'bengali', assamese: 'assamese', gujarati: 'gujarati', gurmukhi: 'gurmukhi', odia: 'oriya', roman: 'iast' };
// Each script's own spelling habits, applied after the letter-for-letter conversion. Still to be checked by native readers.
const anusvara = (s, base) => { // homorganic nasal before a stop is written with the dot: సంగ, not సఙ్గ
  const ch = n => String.fromCharCode(base + n), v = ch(0x4d), dot = ch(0x02);
  for (let g = 0; g < 5; g++) {
    const a = 0x15 + g * 5 + (g > 3 ? 1 : 0), stops = [0, 1, 2, 3].map(k => ch(a + k)).join('');
    s = s.replace(new RegExp(ch(a + 4) + v + `(?=[${stops}])`, 'g'), dot);
  }
  return s;
};
const HABIT = {
  telugu: s => anusvara(s, 0x0c00), kannada: s => anusvara(s, 0x0c80), gujarati: s => anusvara(s, 0x0a80),
  malayalam: s => s.replace(/ര്(?=[ക-ഹ])(?!യ)/g, 'ർ').replace(/മ്(?=\s|$)/g, 'ം').replace(/ന്(?=\s|$)/g, 'ൻ'),
  roman: s => s.replace(/~(?=l)/g, 'm̐'),
  tamil: s => s.replace(/\(அ\)\(அ\)/g, '(ஆ)').replace(/ம்²/g, 'ம்').replace(/ம்³(?=ல்ல)/g, 'ம்').replace(/\.\.$/, '॥').replace(/\.$/, '।'),
  // ঽ stands for a swallowed vowel, so ayam after it is not the start of a word: শাশ্বতোঽয়ং, but যশোঽযশঃ.
  bengali: s => s.replace(/(?<=[ক-হা-ৌৰৱঅ-ঔ])য|(?<=ঽ)য(?=[ংম])/g, 'য়').replace(/ত্(?=[সকপ\s]|$)/g, 'ৎ'),
  odia: s => s.replace(/ଵ/g, 'ୱ').replace(/(?<=[କ-ହା-ୌ୍ଅ-ଔୱ])ଯ|(?<=ଽ)ଯ(?=[ଂମ])/g, 'ୟ'),
  gurmukhi: s => s.replace(/ऽ/g, '’').replace(/ृ/g, '੍ਰਿ').replace(/ॄ/g, '੍ਰੀ').replace(/ऋ/g, 'ਰਿ').replace(/(\u0a36|\u0a38\u0a3c)\u0a3c*/g, '\u0a36'),
};
HABIT.assamese = HABIT.bengali;
for (const [name, scheme] of Object.entries(SCRIPTS)) {
  const write = l => (l[0] === '@' ? '@' : '') + (HABIT[name] ?? (x => x))(sanscript.t(l.replace(/^@/, ''), 'devanagari', scheme));
  const out = { names: NAMES.map(n => write(n[0])), verses: rows.map(r => r.sa.map(write)) };
  const left = JSON.stringify(out).match(/[\u0900-\u0963]/g);
  if (left) throw new Error(`${name}: Devanagari left over: ${[...new Set(left)]}`);
  writeFileSync(`${root}data/script-${name}.json`, JSON.stringify(out));
}
