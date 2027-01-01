// The Explore pages, and the parts under a verse that look across the whole Gita: teachers, echoes and rhythm.
// The longer texts are in English for now. Their data is built by tools/build-more.mjs from tools/deep.mjs.

// The rhythm of a line, worked out from its Roman letters. A syllable is heavy when its vowel is long, or when it
// ends in ṃ, ḥ or a consonant. Returns the line's quarters, each a list of { t: letters, heavy }.
const isV = c => 'aāiīuūṛṝḷeo'.includes(c);
export function beat(line) {
  const s = line.replace(/\s*[|]+\s*$/, ''), found = [], all = []; // found: [start, end, long vowel]
  for (let i = 0; i < s.length; i++) if (isV(s[i])) {
    const two = s[i] === 'a' && (s[i + 1] === 'i' || s[i + 1] === 'u');
    found.push([i, i + (two ? 2 : 1), two || 'āīūṝeo'.includes(s[i])]); if (two) i++;
  }
  let from = 0;
  found.forEach(([, end, long], k) => {
    const last = k === found.length - 1, gap = s.slice(end, last ? s.length : found[k + 1][0]), sounds = [...gap.matchAll(/m̐l|[kgcjṭḍtdpb]h|[^\s'ṃḥ-]/g)], mark = gap.search(/[ṃḥ]/);
    let cut = last ? s.length : gap[0] === ' ' ? end : mark >= 0 ? end + mark + 1 : sounds.length > 1 ? end + sounds[0].index + sounds[0][0].length : end;
    while (s[cut] === ' ') cut++;
    all.push({ t: s.slice(from, cut), heavy: long || mark >= 0 || sounds.length > (last ? 0 : 1) }); from = cut;
  });
  const n = all.length; if (n < 13) return [all];
  const gapAt = k => all[k - 1].t.endsWith(' '), lo = Math.floor(n / 2), hi = Math.ceil(n / 2), at = !gapAt(lo) && gapAt(hi) ? hi : lo; // a few lines have one syllable more
  return [all.slice(0, at), all.slice(at)];
}
export const isLong = ls => beat(ls.findLast(l => l[0] !== '@'))[0].length > 9;

const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/sh/g, 's').replace(/ch/g, 'c');
const loose = s => plain(s).replace(/w/g, 'v').replace(/oo/g, 'u').replace(/ee/g, 'i').replace(/aa/g, 'a').replace(/gy/g, 'jn').replace(/th/g, 't'); // "yagya", "vishwaroop"
const means = (x, p) => x[1].some(g => ` ${plain(g).replace(/[^a-z]+/g, ' ')} `.includes(` ${p} `)); // "war" before "afterwards"
export const CARDS = [['wordbook', 4], ['names', 10], ['people', 1], ['teachers', 13], ['echo', 15], ['rhythm', 9], ['poem', 11], ['story', 18]]; // page, picture

export function explore({ t, esc, inner, page, back, rowOf, get, me, verses, roman, name, tag, more, spelt }) {
  const en = body => `<div class="prose" lang="en" dir="ltr">${body}</div>`, chip = id => `<a href="#${id}">${id}</a>`, chips = ids => `<div class="nums wide" dir="ltr">${[...new Set(ids)].map(chip).join('')}</div>`;
  const verse = id => verses().find(v => `${v.c}.${v.n}` === id), english = id => esc(verse(id).en.filter(l => l[0] !== '@').join(' '));
  const word = (w, x) => `<a class="word" href="#word/${encodeURIComponent(w)}"><span lang="sa">${esc(x[0])}</span> <i lang="sa-Latn">${esc(w)}</i><small>${esc(x[1][0])}</small></a>`;
  const teachers = (id, d) => { const [ask, said] = d.teachers[id]; return `<p class="ask">${ask}</p>${Object.entries(said).map(([k, ps]) => `<section class="said"><h3>${d.books[k][0]}</h3>${ps.map(p => `<blockquote>${esc(p)}</blockquote>`).join('')}</section>`).join('')}`; };
  const credits = d => Object.values(d.books).map(([n, , by]) => `${n}: ${by}`).join(' ');
  const pair = (id, [from, words]) => `<div class="pair"><p><b><a href="#${id}">Gita ${id}</a></b>${english(id)}</p><p><b>${from}</b>${esc(words)}</p></div>`;
  const HAAS = 'Matched by George C. O. Haas, 1922. Upanishads in Max Müller’s English, 1879 and 1884.';
  const drum = ls => `<div class="beat" dir="ltr">${ls.filter(l => l[0] !== '@').flatMap(beat).map(q => `<p>${q.map(s => `<span class="${s.heavy ? 'long' : 'short'}">${esc(s.t.trim())}</span>`).join('')}</p>`).join('')}</div><button class="line-act" data-do="beat">${t('play')}</button>`;
  const metre = ls => { const q = ls.filter(l => l[0] !== '@').flatMap(beat), n = isLong(ls) ? 11 : 8, odd = q.some(x => x.length !== n); return `<p lang="en">${n === 8 ? 'Shloka: 8 syllables in each quarter.' : 'Trishtubh: 11 syllables in each quarter.'}${odd ? ' This verse has one syllable more in places.' : ''} A wide bar is long and lasts two beats. A narrow one is short and lasts one.</p>`; };
  const parts = (id, d) => ({
    teachers: d.teachers[id] && [t('teachers'), teachers(id, d), credits(d)],
    echo: (d.upanishads[id] || d.echoes[id]) && [t('echo'), (d.upanishads[id] ? pair(id, d.upanishads[id]) : '') + (d.echoes[id] ?? []).map(([w, ids]) => `<p class="also-see"><i lang="sa-Latn">${esc(w)}</i> ${ids.map(chip).join('')}</p>`).join(''), d.upanishads[id] ? HAAS : ''],
  });
  const PAGE = {
    async wordbook() {
      const all = Object.entries(await get('words')), total = all.reduce((n, [, x]) => n + x[3], 0), top = [...all].sort((a, b) => b[1][3] - a[1][3]).slice(0, 100);
      inner(t('wordbook'), `<input type="search" data-words aria-label="${t('find')}" placeholder="${t('find')}" value="${esc(asked)}" autocomplete="off">${en(`<p>The Gita has ${all.length.toLocaleString('en')} different word forms. These 100 come most often, and they make up ${Math.round(top.reduce((n, [, x]) => n + x[3], 0) / total * 100)} of every 100 words you recite. Learn them first.</p>`)}<div class="words" lang="en" dir="ltr"></div>`, 4);
      const fill = q => { const p = plain(q.trim()), l = loose(q.trim()), o = /[\u0900-\u0d7f]/.test(q) && spelt(q); let hit = !p ? top : all.filter(([w, x]) => plain(w).includes(p) || (o && spelt(x[0]).includes(o)) || (p.length > 2 && x[1].some(g => g.toLowerCase().includes(q.trim().toLowerCase())))).sort((a, b) => plain(b[0]).startsWith(p) - plain(a[0]).startsWith(p) || means(b[1], p) - means(a[1], p) || b[1][3] - a[1][3]).slice(0, 100); if (!hit.length && /[a-z]/.test(l)) hit = all.filter(([w]) => loose(w).includes(l)).slice(0, 100); asked = q; const box = document.querySelector('.words'); if (box) box.innerHTML = hit.map(([w, x]) => word(w, x)).join('') || `<p class="soft">${t('nothing')}</p>`; };
      PAGE.wordbook.find = fill; fill(asked);
    },
    async word(w) {
      const all = await get('words'), x = Object.hasOwn(all, w) ? all[w] : null; if (!x) { location.hash = 'wordbook'; return; }
      const like = w.length > 3 ? Object.entries(all).filter(([k]) => k !== w && k.slice(0, 4) === w.slice(0, 4)).sort((a, b) => b[1][3] - a[1][3]).slice(0, 24) : [];
      page(+x[2][0].split('.')[0], 'mid', back('wordbook'), `<h1 lang="sa">${esc(x[0])}</h1><p class="name" lang="sa-Latn">${esc(w)}</p>`, `<div lang="en" dir="ltr"><p class="lead">${x[1].map(esc).join('; ')}</p><p class="by">Annie Besant and Bhagavan Das, 1905</p></div>
      <p class="soft small" dir="ltr">× ${x[3]}</p><ul class="list">${x[2].map(id => rowOf(id)).join('')}</ul>${like.length ? `<h2 lang="en" dir="ltr">Words that begin the same way</h2><div class="words" lang="en" dir="ltr">${like.map(([k, y]) => word(k, y)).join('')}</div>` : ''}`);
    },
    async names() {
      const d = await get('deep'), list = who => `<ul class="names">${d.names[who].map(([s, r, g, ids]) => `<li><h3><span lang="sa">${s}</span> <i lang="sa-Latn">${r}</i></h3><p>${g}</p><p class="ids">${ids.slice(0, 12).map(chip).join('')}${ids.length > 12 ? `<span>and ${ids.length - 12} more</span>` : ''}</p></li>`).join('')}</ul>`;
      inner(t('names'), en(`<p>Krishna and Arjuna hardly ever call each other by one name. Each name says something about the person, and often fits the moment.</p><h2>Krishna</h2>${list('krishna')}<h2>Arjuna</h2>${list('arjuna')}<p class="by">Verses found from the word list of Besant and Das. Meanings compared with Monier-Williams’s Sanskrit dictionary where we could.</p>`), 10);
    },
    async people() {
      const d = await get('deep'), list = k => `<ul class="names">${d.people[k].map(([n, who, ids]) => `<li><h3>${n}</h3><p>${who}</p><p class="ids">${ids.split(' ').map(chip).join('')}</p></li>`).join('')}</ul>`;
      inner(t('people'), en(`<p>The first chapter names warriors on both sides. Most of them are related, and that is why Arjuna puts down his bow.</p><h2>Who tells the story</h2>${list('tellers')}<h2>With the Pandavas</h2>${list('pandavas')}<h2>With the Kauravas</h2>${list('kauravas')}<h2>Six conches</h2><p>Each hero’s conch has a name.</p>${list('conches')}<p class="by">Family ties are as told in the Mahabharata.</p>`), 1);
    },
    async teachers() {
      const d = await get('deep');
      inner(t('teachers'), en(`<p>Three great teachers read the same Sanskrit and came to different answers. Here they are side by side, in the English of older books. Read the verse first, and see which answer you would give.</p>${Object.values(d.books).map(([n, idea]) => `<p><b>${n}.</b> ${idea}</p>`).join('')}${Object.keys(d.teachers).map(id => `<h2><a href="#${id}">${id}</a></h2><p>${english(id)}</p>${teachers(id, d)}`).join('')}<p class="by">${credits(d)} “…” marks words left out.</p>`), 13);
    },
    async echo() {
      const d = await get('deep'), seen = new Map(); for (const [id, list] of Object.entries(d.echoes)) for (const [w, ids] of list) seen.set([id, ...ids].sort().join(), [w, [id, ...ids]]);
      inner(t('echo'), en(`<p>The Gita speaks to older texts, and to itself.</p><h2>With the Upanishads</h2><p>These verses say almost the same as a verse in an Upanishad. In some the Sanskrit is nearly word for word the same.</p>${Object.entries(d.upanishads).map(([id, x]) => pair(id, x)).join('')}<p class="by">${HAAS}</p>
      <h2>Lines that come back</h2><p>These quarters return in another verse. If you know one, you already know part of the other.</p>${[...new Map([...seen.values()].map(x => [x[0] + x[1].length, x])).values()].map(([w, ids]) => `<p class="also-see"><i lang="sa-Latn">${esc(w)}</i> ${ids.sort((a, b) => a.split('.')[0] - b.split('.')[0] || a.split('.')[1] - b.split('.')[1]).map(chip).join('')}</p>`).join('')}`), 15);
    },
    async rhythm() {
      const d = await get('deep'), show = async id => { const ls = (await roman())[verses().findIndex(v => `${v.c}.${v.n}` === id)]; return `<h3><a href="#${id}">${id}</a></h3><div class="drum">${drum(ls)}</div>`; };
      const a = await show('2.47'), b = await show('2.20');
      inner(t('rhythm'), en(`<p>Sanskrit verse is built from long and short syllables, not from rhyme. A long syllable lasts two beats and a short one lasts one. Feel the pattern first, and the words are easier to remember.</p>
      <h2>Shloka, 8 syllables a quarter</h2><p>${701 - d.long.length} of the 701 verses are in this metre. Each verse has four quarters.</p>${a}<h2>Trishtubh, 11 syllables a quarter</h2><p>${d.long.length} verses use this longer, grander line. Most of them are in chapter 11, when Arjuna sees the universal form.</p>${b}${chips(d.long)}
      <h2>How to tell long from short</h2><p>A syllable is long if its vowel is long (ā, ī, ū, e, o, ai, au), or if it ends in ṃ, ḥ or a consonant. At the end of a quarter the voice rests, so the last syllable may be either.</p><p>The patterns are worked out by a program from the Roman letters. They show the beat only. The tune comes from a teacher.</p>`), 9);
    },
    async poem(c) {
      c = +c || 0; const all = await get('poem');
      if (!all[c - 1]) return inner(t('poem'), en(`<p><i>The Song Celestial</i> is the whole Gita as an English poem, by Edwin Arnold, 1885. Gandhi first met the Gita through it.</p>`) + `<ul class="list">${all.map((ls, k) => `<li><a class="row" href="#poem/${k + 1}"><b>${k + 1}</b><span><i lang="${tag(me.script)}" dir="ltr">${esc(name(k + 1))}</i><small lang="en" dir="ltr">${esc(ls.find(l => l[0] !== '@'))}</small></span></a></li>`).join('')}</ul>`, 11);
      page(c, 'mid', back('poem'), `<h1><span class="num">${c}</span> <span class="name" lang="en">The Song Celestial</span></h1>`, `<div class="poem" lang="en" dir="ltr">${all[c - 1].map(l => l[0] === '@' ? `<h2>${esc(l.slice(1))}</h2>` : `<p>${esc(l)}</p>`).join('')}<p class="by">Edwin Arnold, 1885. A free poem, so its lines do not match verse numbers.</p></div><p><a class="more" href="#chapter/${c}">${t('chapter')} ${c}</a></p>
      <div class="turn">${c > 1 ? `<a rel="prev" href="#poem/${c - 1}">${c - 1}</a>` : '<span></span>'}${c < 18 ? `<a rel="next" href="#poem/${c + 1}">${c + 1}</a>` : ''}</div>`);
    },
    async story() {
      const d = await get('deep');
      inner(t('story'), en(`<p>How one conversation travelled for two thousand years.</p><ol class="time">${d.history.map(([when, what, how, src, url]) => `<li><b>${when}</b><h3>${what}</h3><p>${how}</p><p class="by">Source: <a href="${url}">${src}</a></p></li>`).join('')}</ol>`), 18);
    },
  };
  let asked = '';
  return { PAGE, parts, drum: ls => metre(ls) + drum(ls) };
}

// Plays the pattern as soft taps, one beat for a short syllable and two for a long one, and lights up each syllable.
let stopNow = null;
export function playBeat(button, words) {
  const was = stopNow?.button; stopNow?.(); if (was === button) return;
  const box = button.previousElementSibling, bars = [...box.querySelectorAll('span')], Sound = window.AudioContext ?? window.webkitAudioContext, sound = Sound && new Sound(), UNIT = .23;
  let at = .12; const timers = [];
  bars.forEach((b, i) => {
    const long = b.classList.contains('long') ? 2 : 1, start = at, rest = !b.nextElementSibling;
    if (sound) {
      const o = sound.createOscillator(), g = sound.createGain(), from = sound.currentTime + start; o.type = 'triangle'; o.frequency.value = long === 2 ? 196 : 294;
      g.gain.setValueAtTime(0, from); g.gain.linearRampToValueAtTime(.22, from + .012); g.gain.exponentialRampToValueAtTime(.001, from + long * UNIT * .92); o.connect(g).connect(sound.destination); o.start(from); o.stop(from + long * UNIT);
    }
    timers.push(setTimeout(() => { box.querySelector('.now')?.classList.remove('now'); b.classList.add('now'); }, start * 1e3));
    at += long * UNIT + (rest ? UNIT * 1.5 : 0);
  });
  stopNow = () => { timers.forEach(clearTimeout); box.querySelector('.now')?.classList.remove('now'); sound?.close(); button.textContent = words.play; stopNow = null; };
  stopNow.button = button; button.textContent = words.stop; timers.push(setTimeout(() => stopNow?.(), at * 1e3));
}
export const hush = () => stopNow?.();
