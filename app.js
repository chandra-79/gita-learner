import { LANGS, SCRIPTS } from './strings.js';
import { ALSO, GITA, TOUR } from './about.js';
import { WORLD, lotusOf, picture as thumb, scene } from './art.js';
import { CARDS, explore, hush, playBeat } from './explore.js';

const $ = s => document.querySelector(s), main = $('#main'), sheet = $('#sheet');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const DAY = 864e5, GAPS = [1, 3, 7, 14, 30, 60, 120];
const today = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / DAY); };

// Everything a reader keeps lives in this one record, on their device only.
const load = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch { return or; } };
const isNew = !['gita', 'gita_welcomed', 'gita_history'].some(k => load(k, null));
let me = mended(load('gita', null));
// What is damaged in the record is left out, so the rest still opens.
function mended(d) {
  const bag = v => !!v && typeof v === 'object' && !Array.isArray(v), num = Number.isFinite, usual = firstTime();
  if (!bag(d)) return usual;
  const fits = { lang: v => Object.hasOwn(LANGS, v), script: v => Object.hasOwn(SCRIPTS, v), second: v => v === '' || Object.hasOwn(SCRIPTS, v), size: v => num(v) && v >= .8 && v <= 1.6, at: v => typeof v === 'string', saved: Array.isArray, notes: bag, learn: bag, read: bag, days: bag, seen: Array.isArray, row: v => num(v?.n) && num(v?.last), best: num, open: bag, want: bag, rate: num };
  for (const k in fits) if (d[k] !== undefined && !fits[k](d[k])) delete d[k];
  for (const k of ['saved', 'notes', 'learn', 'read']) if (usual[k] !== undefined) d[k] ??= usual[k];
  for (const [k, l] of Object.entries(d.learn)) if (!GAPS[l?.box] || !num(l.due)) delete d.learn[k];
  for (const [k, n] of Object.entries(d.notes)) if (typeof n !== 'string') delete d.notes[k];
  if (d.seen) d.seen = d.seen.filter(Array.isArray);
  return { ...usual, ...d };
}
function firstTime() {
  const lang = (navigator.languages ?? ['en']).map(l => l.slice(0, 2)).find(l => LANGS[l]) ?? 'en';
  const was = k => k.replace('_', '.'), notes = Object.entries(load('gita_notes', {})).map(([k, v]) => [was(k), v]); // from the earlier version
  return { lang, script: lang === 'en' ? 'devanagari' : LANGS[lang][1], second: lang === 'en' ? 'roman' : '', look: 'night', size: 1, at: '1.1', saved: [].concat(load('gita_bookmarks', [])).map(was), notes: Object.fromEntries(notes), learn: {} };
}
// Reading progress and days in a row, also brought over from the earlier version. "row" is { n: days, last: day number }.
me.read ??= Object.fromEntries(Object.keys(load('gita_progress', {})).map(k => [k.replace('_', '.'), 1]));
me.row ??= (o => { const d = new Date(o?.lastDate ?? NaN); return d > 0 && o.count > 0 ? { n: o.count, last: Math.floor((d - d.getTimezoneOffset() * 6e4) / DAY) } : { n: 0, last: 0 }; })(load('gita_streak', null));
const dayOf = d => Math.floor((d - d.getTimezoneOffset() * 6e4) / DAY);
me.best ??= Math.max(load('gita_streak', {}).best || 0, me.row.n);
me.days ??= Object.fromEntries(Object.keys(load('gita_reading_days', {})).map(k => new Date(k)).filter(d => d > 0).map(d => [dayOf(d), 1]));
me.seen ??= [].concat(load('gita_history', [])).filter(h => h?.key).map(h => [h.key.replace('_', '.'), h.ts]);
me.look = document.documentElement.dataset.pick; // look.js has worked it out
const keep = () => { try { localStorage.setItem('gita', JSON.stringify(me)); } catch {} };
const t = k => LANGS[me.lang][2][k] ?? LANGS.en[2][k];

let text, index = new Map(), scripts = {};
const getJSON = async p => { const r = await fetch(p); if (!r.ok) throw new Error(p); return r.json(); };
const more = {}, needMore = async c => more[c] ??= await getJSON(`data/more-${c}.json`); // translations, word meanings and commentary, one file a chapter
const kept = {}, get = async k => kept[k] ??= await getJSON(`data/${k}.json`); // words, deep, poem: for the Explore pages
async function needScript(s) { if (s && s !== 'devanagari' && !scripts[s]) scripts[s] = await getJSON(`data/script-${s}.json`); }
const lines = (i, s) => s === 'devanagari' ? text.verses[i].sa : scripts[s].verses[i];
const name = (c, s = me.script) => s === 'devanagari' ? text.names[c - 1][0] : scripts[s].names[c - 1];
const ref = v => `${v.c}.${v.n}`, tag = s => SCRIPTS[s][1];
const show = ls => ls.map(l => l[0] === '@' ? `<p class="who">${esc(l.slice(1))}</p>` : `<p>${esc(l.replace(/ (?=[।॥|]+$)/, '\u00a0'))}</p>`).join('');
let quiet; const say = (m, ms = 3000) => { $('#say').textContent = m; clearTimeout(quiet); quiet = setTimeout(() => $('#say').textContent = '', ms); };
const dueNow = () => Object.entries(me.learn).filter(([, l]) => l.due <= today()).sort((a, b) => a[1].due - b[1].due).map(([k]) => k);

const dark = matchMedia('(prefers-color-scheme: dark)'); dark.addEventListener('change', () => dress());
function dress() {
  const root = document.documentElement;
  root.lang = me.lang; root.dir = me.lang === 'ur' ? 'rtl' : 'ltr'; root.style.setProperty('--size', me.size);
  root.dataset.look = me.look === 'auto' ? (dark.matches ? 'night' : 'day') : me.look; root.classList.toggle('still', !!me.still);
}
addEventListener('beforeprint', () => { document.documentElement.dataset.look = 'day'; }); addEventListener('afterprint', () => dress()); // paper is white
function nav(here) {
  const due = dueNow().length;
  $('#nav').innerHTML = [['today', 'today'], ['read', me.at], ['recite', 'recite'], ['review', 'review'], ['search', 'search']].map(([k, h]) => `<a href="#${h}"${here === k ? ' aria-current="page"' : ''}>${ic(k)}<span>${t(k)}</span>${k === 'review' && due ? `<small>${due}</small>` : ''}</a>`).join('');
}
// Small line drawings for the menu and the buttons.
const ICON = {
  today: 'M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10ZM12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.6 4.6L6 6M18 18l1.4 1.4M19.4 4.6L18 6M6 18l-1.4 1.4', read: 'M12 6C9 3.6 5.5 3.6 2.5 4.6V19c3-1 6.5-1 9.5 1.4c3-2.4 6.500-2.4 9.500-1.4V4.600C18.500 3.600 15 3.600 12 6ZM12 6v14',
  recite: 'M12 20C6 19 3 15 2 10c3 0 5 1 6.500 3C8 9 9.500 5.500 12 3c2.500 2.500 4 6 3.500 10c1.500-2 3.500-3 6.500-3c-1 5-4 9-10 10Z', review: 'M4 12a8 8 0 0 1 14-5.300L20.500 9M20.500 3.500V9H15M20 12a8 8 0 0 1-14 5.300L3.500 15M3.500 20.500V15H9', search: 'M10.500 3.500a7 7 0 1 0 0 14a7 7 0 0 0 0-14ZM15.600 15.600L21 21',
  save: 'M6 3.500h12V21l-6-4.500L6 21Z', done: 'M4 12.500l5.500 5.500L20.500 6.500', note: 'M4 20l1-5L16.500 3.500l4 4L9 19ZM14 6l4 4', share: 'M12 15V3M7.500 7L12 2.700L16.500 7M5 12v8.500h14V12', image: 'M3.500 4.500h17v15h-17ZM3.500 16l5-5l4.500 4.500l2.500-2.500l5 5M15.500 8.500h.1', listen: 'M4 9.500v5h3.500L12 19V5L7.500 9.500ZM15.500 9a4 4 0 0 1 0 6M18 6a8.500 8.500 0 0 1 0 12',
};
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;

// The picture behind each page. It stays put while the page changes, and fades to the next chapter's picture.
let drawn;
function stage(c, size) {
  const root = document.documentElement, art = $('#art'), [deep, light] = WORLD[c];
  document.body.dataset.stage = size; if (drawn === c) return;
  drawn = c; me.tint = [deep, light]; root.style.setProperty('--deep', deep); root.style.setProperty('--light', light);
  document.querySelectorAll('meta[name=theme-color]').forEach(m => m.content = deep);
  const old = [...art.children], el = document.createElement('div'); el.innerHTML = scene(c); art.append(el);
  if (old.length) { el.className = 'in'; setTimeout(() => old.forEach(x => x.remove()), 700); }
}
const cOf = id => +id.split('.')[0];
// The top of every page: a picture with the title over it.
function top(c, size, left, title, right = '') {
  stage(c, size);
  return `<header class="head"><div class="top">${left}<span>${right}<button data-do="settings" aria-label="${t('settings')}">Aa</button></span></div><div class="title">${title}</div></header>`;
}
const mail = (subject, body) => `mailto:info@ajnacs.com?subject=${encodeURIComponent(subject)}&amp;body=${encodeURIComponent(body)}`;
const page = (c, size, left, title, body, right) => { main.innerHTML = `${top(c, size, left, title, right)}<div class="body">${body}<footer><a class="home" href="https://chandralanka.com/#gita-learner" aria-label="${t('projects')}"><img class="on-day" src="icons/sun.svg" alt="" width="64" height="64"><img class="on-night" src="icons/sun-night.svg" alt="" width="64" height="64"></a>
  <div><p><a href="${mail('Feedback on Gita Learner', 'What happened, or what is missing:\n')}">${t('feedback')}</a><a href="${mail('Thank you for Gita Learner', 'How it helped:\n')}">${t('thanks')}</a><button data-do="sharePage">${t('sharePage')}</button><a href="https://chandralanka.com/#gita-learner">${t('projects')}</a></p><small lang="en" dir="ltr">© 2026 Ajna Consulting Services. Work by others belongs to them, under its own licence.</small></div></footer></div>`; };
const back = h => `<a href="#${h}">${t('back')}</a>`, calm = () => me.still || matchMedia('(prefers-reduced-motion: reduce)').matches;

// A shower of petals, for a finished chapter, a reading milestone, a good quiz or a verse learnt.
function petals(k = 46) {
  if (calm()) return;
  const box = document.createElement('div'); box.className = 'petals'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
  for (let i = 0; i < k; i++) {
    const p = document.createElement('i'), size = 10 + Math.random() * 16; box.append(p);
    p.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size * 1.5}px;background:${['#f5b82e', '#ff8a3d', '#e2587f', '#ffd98a', '#d9472b'][i % 5]}`;
    p.animate([{ transform: `translate(0,-12vh) rotate(${Math.random() * 360}deg)` }, { transform: `translate(${(Math.random() - .5) * 40}vw,112vh) rotate(${(Math.random() - .5) * 1400}deg)` }], { duration: 2600 + Math.random() * 2600, delay: Math.random() * 900, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'both' });
  }
  setTimeout(() => box.remove(), 6400);
}
const say2 = (k, n) => t(k).replace('{n}', n);
const MILES = [3, 7, 14, 21, 30, 50, 75, 100, 200, 365];
function active() {
  const d = today(), w = me.row;
  me.days[d] = 1;
  if (w.last === d || w.last === d + 1) return; // tomorrow's date is already in after a flight west
  me.row = { n: w.last === d - 1 ? w.n + 1 : 1, last: d }; me.best = Math.max(me.best, me.row.n);
  if (MILES.includes(me.row.n)) { say(say2('mile', me.row.n)); petals(); }
}
const rowNow = () => me.row.last >= today() - 1 ? me.row.n : 0;
let reading; // a verse counts as read after five seconds on the screen, or when you go on from it
const watch = id => { clearTimeout(reading); reading = setTimeout(() => { if (me.at === id && $('main [data-do=read]') && !document.hidden) markRead(id); }, 5000); };
const unread = new Set(); // verses marked unread by hand stay unread until the app is opened again
function markRead(id, byHand) {
  if (unread.has(id) && !byHand) return;
  const fresh = !me.read[id], c = +id.split('.')[0];
  unread.delete(id); active(); me.read[id] = 1; keep();
  const b = $('[data-do=read]'); if (b && me.at === id) { b.setAttribute('aria-pressed', true); b.lastChild.data = t('isRead'); }
  if (fresh && range(c, c).every(x => me.read[x])) { say(`${t('chapter')} ${c}. ${t('chapterDone')}`, 5000); petals(70); }
}
const range = (a, b) => text.verses.filter(v => v.c >= a && v.c <= b).map(ref);
const PLANS = {
  beginner: () => '1.1 2.11 2.13 2.14 2.17 2.19 2.20 2.22 2.47 2.56 3.16 3.19 3.27 3.35 4.7 4.8 4.14 4.24 5.29 6.5 6.6 6.19 7.7 9.22 9.27 11.33 12.2 15.15 18.61 18.66'.split(' '),
  essentials: () => '1.1 2.11 2.13 2.14 2.17 2.19 2.20 2.22 2.23 2.47 2.53 2.56 2.62 2.63 3.16 3.19 3.21 3.27 3.35 4.1 4.7 4.8 4.14 4.24 4.39 5.10 5.29 6.5 6.6 6.19 7.7 8.5 8.7 9.22 9.27 9.34 10.8 10.20 11.33 12.2 12.6 12.7 13.2 13.33 15.1 15.15 17.3 18.61 18.65 18.66'.split(' '),
  karma: () => range(3, 5), journey: () => range(1, 18),
};
const where = v => `${t('chapter')} ${v.c} · ${t('verse')} ${v.n}`;

function readView(i) {
  const v = text.verses[i], id = ref(v), prev = text.verses[i - 1], next = text.verses[i + 1];
  me.at = id; me.seen = [[id, Date.now()], ...me.seen.filter(([k]) => k !== id)].slice(0, 50); keep(); clearTimeout(reading); watch(id);
  const plan = PLANS[me.plan]?.() ?? [], at = plan.indexOf(id), after = at < 0 ? null : plan[at + 1];
  page(v.c, 'mid', `<a href="#chapter/${v.c}">${t('chapter')} ${v.c}</a>`, `<h1 class="num">${id}</h1><p class="name" lang="${tag(me.script)}">${esc(name(v.c))}</p><p lang="en" dir="ltr">${text.names[v.c - 1][1]}</p>`, `
  <article aria-label="${where(v)}">
  <div class="sa" lang="${tag(me.script)}" dir="ltr">${show(lines(i, me.script))}</div>
  ${me.second && me.second !== me.script ? `<div class="also" lang="${tag(me.second)}" dir="ltr">${show(lines(i, me.second))}</div>` : ''}
  <div class="en" lang="en" dir="ltr">${show(v.en)}</div>
  <p class="by">Annie Besant, 1922${me.lang === 'en' ? '' : ' · ' + t('meaning')}</p></article>
  ${me.learn[id] ? `<p class="soft small">${t('learning')}</p>` : `<a class="main-act" href="#recite/${id}">${t('learn')}</a>`}
  <div class="acts"><button data-do="save" aria-pressed="${me.saved.includes(id)}">${ic('save')}${t(me.saved.includes(id) ? 'saved' : 'save')}</button>
  <button data-do="read" aria-pressed="${!!me.read[id]}">${ic('done')}${t(me.read[id] ? 'isRead' : 'markRead')}</button>
  <button data-do="note" aria-expanded="${!!me.notes[id]}">${ic('note')}${t('note')}</button><button data-do="share">${ic('share')}${t('share')}</button><button data-do="image">${ic('image')}${t('image')}</button>${voice() ? `<button data-do="listen">${ic('listen')}${t('listen')}</button>` : ''}</div>
  <textarea class="note" aria-label="${t('note')}"${me.notes[id] ? '' : ' hidden'}>${esc(me.notes[id] ?? '')}</textarea>
  ${ALSO[id] ? `<p class="also-see">${t('seeAlso')} ${ALSO[id].map(x => `<a href="#${x}">${x}</a>`).join('')}</p>` : ''}
  <div id="more"></div>
  ${after ? `<p><a rel="plan" class="more" href="#${after}">${t('planNext')}: ${after}</a></p>` : ''}
  <div class="turn">${prev ? `<a rel="prev" href="#${ref(prev)}">${ref(prev)}</a>` : '<span></span>'}<span>${v.n} / ${text.verses.filter(x => x.c === v.c).length}</span>${next ? `<a rel="next" href="#${ref(next)}">${ref(next)}</a>` : ''}</div>`);
  fill(v.c, m => partsOf(m, v), () => me.at === id);
}
// Everything under the verse that opens on a tap. What a reader opens stays open on the next verse.
async function fill(c, make, still) {
  try { await Promise.all([needMore(c), get('deep'), needScript('roman')]); } catch { return; } // offline and not kept yet
  const box = $('#more'); if (box && still()) box.innerHTML = make(more[c]);
}
const part = (k, title, body, by, lang) => `<details data-part="${k}"${me.open?.[k] ?? k === me.lang ? ' open' : ''}><summary>${title}</summary><div${lang ? ` lang="${lang}" dir="ltr"` : ''}>${body}</div>${by ? `<p class="by" lang="en" dir="ltr">${by}</p>` : ''}</details>`;
function partsOf(m, v) {
  const at = list => list.find(([a, b]) => a <= v.n && v.n <= b), span = ([a, b]) => a < b ? `<p class="soft small">${v.c}.${a}–${b}</p>` : '', hi = at(m.hi), te = m.te[v.n - 1], n = at(m.notes), w = m.words[v.n - 1];
  const all = {
    hi: hi && part('hi', 'हिन्दी', `${span(hi)}<p>${esc(hi[2])}</p>`, 'Lakshman Narayan Garde, 1912. A retelling that explains as it goes, in the Hindi of its time.', 'hi'),
    te: te && part('te', 'తెలుగు', `<p>${te.map(esc).join('<br>')}</p>`, 'Taduri Lakshminarasimha Raya, 1911. A translation in Telugu verse.', 'te'),
    ta: m.ta && part('ta', 'தமிழ்', m.ta[v.n - 1].map(x => x[0] === '@' ? `<p class="soft">${esc(x.slice(1))}</p>` : `<p>${esc(x)}</p>`).join(''), 'Subramania Bharati, before 1921. A translation in Tamil prose.', 'ta'),
    rhythm: part('rhythm', t('rhythm'), EX.drum(scripts.roman.verses[index.get(ref(v))])),
    ...Object.fromEntries(Object.entries(EX.parts(ref(v), kept.deep)).map(([k, x]) => [k, x && part(k, x[0], x[1], x[2], 'en')])),
    words: w && part('words', t('words'), `<dl>${w.map(([d, r, g]) => `<div><dt><span lang="sa">${esc(d)}</span> <a href="#word/${encodeURIComponent(r)}"><i lang="sa-Latn">${esc(r)}</i></a></dt><dd>${esc(g)}</dd></div>`).join('')}</dl>`, 'Annie Besant and Bhagavan Das, 1905', 'en'),
    notes: n && part('notes', t('commentary'), span(n) + n[2].map(([k, x]) => k === 'h' ? `<h3>${esc(x)}</h3>` : `<p>${esc(x)}</p>`).join(''), 'Shankara, translated by Alladi Mahadeva Sastri, 1901', 'en'),
  };
  const mine = ['hi', 'te', 'ta'].filter(k => k === me.lang), rest = ['hi', 'te', 'ta'].filter(k => k !== me.lang);
  return [...mine, 'words', 'rhythm', 'teachers', 'echo', 'notes', ...rest].map(k => all[k] || '').join('');
}
const versesOf = c => text.verses.filter(v => v.c === c), readIn = c => versesOf(c).filter(v => me.read[ref(v)]).length;
function chaptersView() {
  page(cOf(me.at), 'slim', back('today'), `<h1>${t('chapters')}</h1>`, `<ul class="gallery">${text.names.map(([, en], k) => {
    const c = k + 1, all = versesOf(c).length, n = readIn(c);
    return `<li><a href="#chapter/${c}"><img src="${thumb(c)}" alt="" loading="lazy"><b>${c}</b><span><i lang="${tag(me.script)}">${esc(name(c))}</i><small lang="en">${en}</small><small dir="ltr">${n} / ${all}</small></span><u style="--n:${n / all * 100}%"></u></a></li>`;
  }).join('')}</ul>`);
}
function chapterView(c) {
  const vs = versesOf(c), n = readIn(c), next = vs.find(v => !me.read[ref(v)]) ?? vs[0], [, , id, words] = WORLD[c];
  page(c, 'tall', `<a href="#chapters">${t('chapters')}</a>`, `<h1><span class="num">${c}</span> <span class="name" lang="${tag(me.script)}">${esc(name(c))}</span></h1><p lang="en" dir="ltr">${text.names[c - 1][1]}</p><p class="quote"><a href="#${id}" dir="ltr"><q lang="en">${words}</q> ${id}</a></p>`,
    `<a class="main-act" href="#${ref(next)}">${t(n && n < vs.length ? 'go' : 'start')}: ${ref(next)}</a><p class="soft count"><bdi dir="ltr">${n} / ${vs.length}</bdi></p><div class="bar" aria-hidden="true"><i style="--n:${n / vs.length * 100}%"></i></div><div class="nums">${vs.map(v => `<a href="#${ref(v)}"${me.read[ref(v)] ? ' class="in"' : ''}>${v.n}</a>`).join('')}</div>
    <div id="more"></div><p><a class="more" href="#poem/${c}">${t('poem')}: ${t('chapter')} ${c}</a></p>
    <ul class="list">${vs.map(v => rowOf(ref(v))).join('')}</ul>
    <div class="turn">${c > 1 ? `<a rel="prev" href="#chapter/${c - 1}">${c - 1}</a>` : '<span></span>'}${c < 18 ? `<a rel="next" href="#chapter/${c + 1}">${c + 1}</a>` : ''}</div>`);
  fill(c, m => part('outline', t('outline'), `<ul>${m.outline.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`, 'Section headings from Alladi Mahadeva Sastri’s edition, 1901', 'en'), () => here() === 'chapter/' + c);
}
const rowOf = (id, href = id, more = '') => { const i = index.get(id); return `<li><a class="row" href="#${href}"><b>${id}</b><span><i lang="${tag(me.script)}" dir="ltr">${esc(lines(i, me.script).find(l => l[0] !== '@').replace(/ (?=[।॥|]+$)/, '\u00a0'))}</i>${more ? `<small>${more}</small>` : ''}</span></a></li>`; };

// Reciting: each step covers more of the verse; at the last step only the first letter of each line is left.
let step = 0, shown = new Set();
function covered(i) {
  let n = 0;
  return lines(i, me.script).map(l => {
    if (l[0] === '@') return `<p class="who">${esc(l.slice(1))}</p>`;
    let first = true;
    const end = / ([।॥|]+)$/.exec(l)?.[1] ?? '';
    return `<p>${l.replace(/ [।॥|]+$/, '').split(' ').map((w, at, all) => {
      const tail = at === all.length - 1 && end ? `&nbsp;${end}` : '';
      const k = n++, off = !shown.has(k) && (step === 3 || (step === 1 && k % 3 === 1) || (step === 2 && k % 3 !== 0)), hint = step === 3 && first;
      first = false;
      if (!off) return `<span class="w">${esc(w)}</span>${tail}`;
      const g = [...new Intl.Segmenter('sa', { granularity: 'grapheme' }).segment(w)][0].segment;
      return `<span class="nb"><button class="w off" data-word="${k}" aria-label="…">${hint ? `<b>${esc(g)}</b>${esc(w.slice(g.length))}` : esc(w)}</button>${tail}</span>`;
    }).join(' ')}</p>`;
  }).join('');
}
function reciteView(id) {
  const i = index.get(id);
  if (i === undefined) {
    const mine = Object.keys(me.learn).sort((a, b) => index.get(a) - index.get(b)), start = text.verses.filter(v => v.c === 12 && !me.learn[ref(v)])[0];
    page(12, 'mid', '<span></span>', `<h1>${t('recite')}</h1>`, `<p class="lead">${t('first')}</p>${start ? `<a class="main-act" href="#recite/${ref(start)}">${t('start')} ${ref(start)}</a>` : ''}<ul class="list">${mine.map(k => rowOf(k, 'recite/' + k)).join('')}</ul>`);
    return;
  }
  const v = text.verses[i];
  page(v.c, 'slim', `<a href="#${id}">${where(v)}</a>`, `<h1 class="num">${id}</h1>`, `<div class="steps" aria-hidden="true">${[0, 1, 2, 3].map(s => `<i${s <= step ? ' class="on"' : ''}></i>`).join('')}</div>
  <div class="sa" lang="${tag(me.script)}" dir="ltr">${covered(i)}</div>${step ? `<p class="soft small">${t('hidden')}</p>` : `<div class="en" lang="en" dir="ltr">${show(v.en)}</div>`}
  ${step < 3 ? `<button class="main-act" data-do="hide">${t('hideMore')}</button>` : grades()}
  <div class="acts">${step ? `<button data-do="all">${t('showAll')}</button>` : ''}${voice() ? `<button data-do="listen">${ic('listen')}${t('listen')}</button>` : ''}</div>`);
}
const grades = () => `<div class="grade"><button data-grade="0">${t('again')}</button><button data-grade="1">${t('hard')}</button><button data-grade="2">${t('good')}</button></div>`;
function grade(id, g) {
  active();
  const l = me.learn[id], box = !l ? 0 : g === 0 ? 0 : g === 1 ? l.box : Math.min(l.box + 1, GAPS.length - 1);
  if (!l && g === 0) { step = 1; shown.clear(); return reciteView(id); }
  const early = l && g > 0 && l.due > today(); // practice before the day does not push the next review further away
  if (!early) me.learn[id] = { box, due: today() + (l && g === 0 ? 0 : GAPS[box]) };
  if (l && g === 0) again.push(id);
  keep(); step = 0; shown.clear();
  if (!l) { say(t('done')); petals(26); const next = text.verses[index.get(id) + 1]; location.hash = next ? 'recite/' + ref(next) : 'recite'; } else route();
}
let again = [];
function reviewView() {
  const due = dueNow(), id = due.find(k => !again.includes(k)) ?? due[0], mine = Object.entries(me.learn).sort((a, b) => a[1].due - b[1].due);
  if (!due.some(k => !again.includes(k))) again = [];
  if (!id) {
    page(6, 'mid', '<span></span>', `<h1>${t('review')}</h1>`, `<p class="lead">${t(mine.length ? 'noneDue' : 'first')}</p>${mine.length ? '' : `<a class="main-act" href="#recite/12.1">${t('start')} 12.1</a>`}<ul class="list">${mine.map(([k]) => rowOf(k)).join('')}</ul>`);
    return;
  }
  step = 3; const i = index.get(id); main.dataset.id = id;
  page(text.verses[i].c, 'slim', `<a href="#${id}">${t('chapter')} ${text.verses[i].c}</a>`, `<h1 class="num">${id}</h1>`, `<p class="lead">${t('key')}</p>
  <div class="sa" lang="${tag(me.script)}" dir="ltr">${covered(i)}</div>${shown.size ? `<div class="en" lang="en" dir="ltr">${show(text.verses[i].en)}</div>` : ''}
  <div class="acts"><button data-do="all">${t('showAll')}</button></div>${grades()}`, `<span class="chip">${t('due')}: ${due.length}</span>`);
}

function todayView() {
  const n = Object.keys(me.read).length, day = PLANS.essentials()[today() % 50], due = dueNow().length;
  const i = index.get(day), v = text.verses[i], part = [...Array(18).keys()].map(k => readIn(k + 1) / versesOf(k + 1).length);
  page(v.c, 'tall', `<a href="#chapters">${t('chapters')}</a>`, `<h1 class="over">${t('dayVerse')} · ${day}</h1><div class="sa" lang="${tag(me.script)}" dir="ltr">${show(lines(i, me.script))}</div><div class="en" lang="en" dir="ltr">${show(v.en)}</div><a class="main-act" href="#${day}">${t('read')} ${day}</a>`, `
  <section class="grow"><div class="bloom">${lotusOf(part, c => `${t('chapter')} ${c}, ${Math.round(part[c - 1] * 100)}%`)}<p dir="ltr"><b>${n}</b> / 701</p></div>
  <div class="facts"><h2>${say2('read701', n)}</h2><a class="main-act" href="#${me.at}">${t('go')}: ${me.at}</a>
  <ul class="list">${[['days', say2('streak', rowNow())], ['saved', me.saved.length], ['history', me.seen.length], ...(due ? [['review', due]] : [])].map(([k, x]) => `<li><a class="row" href="#${k}"><span>${t(k)}</span><small>${x}</small></a></li>`).join('')}</ul></div></section>
  <h2 class="big">${t('plans')}</h2><ul class="gallery plans">${Object.entries(PLANS).map(([k, f], x) => { const p = f(), n = p.filter(x => me.read[x]).length; return `<li><a href="#plan/${k}"><img src="${thumb([5, 11, 3, 18][x])}" alt="" loading="lazy"><span><i>${t(k)}</i><small dir="ltr">${n} / ${p.length}</small></span><u style="--n:${n / p.length * 100}%"></u></a></li>`; }).join('')}</ul>
  <section class="quiz"><img src="${thumb(17)}" alt="" loading="lazy"><h2 class="big">${t('quiz')}</h2><p>${t('which')}</p><div>${[['en', 'English'], ...new Map([[me.script, SCRIPTS[me.script][0]], ['roman', SCRIPTS.roman[0]]])].map(([k, l]) => `<button data-quiz="${k}">${l}</button>`).join('')}</div></section>
  <h2 class="big">${t('explore')}</h2><ul class="gallery plans explore">${CARDS.map(([k, c]) => `<li><a href="#${k}"><img src="${thumb(c)}" alt="" loading="lazy"><span><i>${t(k)}</i></span></a></li>`).join('')}</ul>
  <ul class="list">${['gita', 'about', 'keys'].map(k => `<li><a class="row" href="#${k}"><span>${t(k)}</span></a></li>`).join('')}</ul>`);
}
const inner = (title, body, c = cOf(me.at)) => page(c, 'mid', back('today'), `<h1>${title}</h1>`, body);
const PAGES = {
  saved: () => inner(t('saved'), listOf(me.saved)),
  history: () => inner(t('history'), listOf(me.seen.map(([k]) => k), Object.fromEntries(me.seen))),
  days: () => {
    const d = today(), from = d - 34, first = new Date(from * DAY).getUTCDay(), name = (n, o) => new Intl.DateTimeFormat(me.lang, { timeZone: 'UTC', ...o }).format(n * DAY);
    inner(t('days'), `<p>${say2('streak', rowNow())}<br><span class="soft">${say2('best', me.best)}</span></p><h2>${t('weeks')}</h2>
    <div class="cal">${[...Array(7).keys()].map(k => `<small aria-hidden="true">${name(3 + k, { weekday: 'narrow' })}</small>`).join('')}${'<i></i>'.repeat(first)}${[...Array(35).keys()].map(k => from + k).map(n => `<span class="${me.days[n] ? 'did' : ''}${n === d ? ' now' : ''}" role="img" aria-label="${name(n, { day: 'numeric', month: 'long' })}${me.days[n] ? ', ' + t('isRead') : ''}">${new Date(n * DAY).getUTCDate()}</span>`).join('')}</div>
    <p class="miles">${MILES.map(n => `<span${me.best >= n ? ' class="did"' : ''}>${n}</span>`).join('')}</p>`);
  },
  gita: () => inner(t('gita'), `<div class="prose" lang="en" dir="ltr">${GITA}</div>`, 18),
  keys: () => inner(t('keys'), `<ul class="list">${[['← →', `${t('back')} / ${t('next')}`], ['/', t('search')], ['R', t('markRead')], ['B', t('save')], ['N', t('note')], ['L', t('listen')], ['A', t('size')], ['P', t('plans')], ['Q', t('quiz')], ['?', t('keys')]].map(([k, w]) => `<li class="row"><kbd>${k}</kbd><span>${w}</span></li>`).join('')}</ul>`),
};
const EX = explore({ t, spelt: s => spelt(s), esc, inner, page, back, rowOf, get, me, name, tag, verses: () => text.verses, roman: async () => { await needScript('roman'); return scripts.roman.verses; } });
const listOf = (ids, when) => ids.length ? `<ul class="list">${ids.filter(k => index.has(k)).map(k => rowOf(k, k, when && new Intl.DateTimeFormat(me.lang, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(when[k]))).join('')}</ul>` : `<p class="soft">${t('empty')}</p>`;
let stop = 0;
function tour() {
  const [h, p] = TOUR[stop], end = stop === TOUR.length - 1;
  openSheet(`<div class="top"><span dir="ltr">${stop + 1} / ${TOUR.length}</span><button data-do="close">${t('close')}</button></div><div lang="en" dir="ltr"><img src="${thumb([6, 5, 1, 12, 7, 9][stop])}" alt=""><h1>${h}</h1><p>${p}</p></div>
  <div class="turn">${stop ? `<button data-do="tourBack">${t('back')}</button>` : '<span></span>'}<button class="main-act" data-do="${end ? 'close' : 'tourNext'}">${t(end ? 'start' : 'next')}</button></div>`);
  $('dialog .main-act').focus();
}
function planView(k) {
  if (!Object.hasOwn(PLANS, k)) return todayView();
  const p = PLANS[k](), left = p.find(x => !me.read[x]), done = p.filter(x => me.read[x]).length;
  me.plan = k; keep();
  page({ beginner: 5, essentials: 11, karma: 3, journey: 18 }[k], 'mid', back('today'), `<h1>${t(k)}</h1><p><bdi dir="ltr">${done} / ${p.length}</bdi></p>`, `<div class="bar" aria-hidden="true"><i style="--n:${done / p.length * 100}%"></i></div>
  ${left ? `<a class="main-act" href="#${left}">${t(done ? 'go' : 'start')}: ${left}</a>` : `<p>${t('planDone')}</p>`}
  <div class="nums wide">${p.map(x => `<a href="#${x}"${me.read[x] ? ' class="in"' : ''}>${x}</a>`).join('')}</div>`);
}

// The quiz shows ten verses and asks for the chapter of each.
let quiz;
const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
async function startQuiz(kind) {
  try { await needScript(kind === 'en' ? '' : kind); } catch { return say(t('needNet'), 6000); }
  quiz = { kind, at: 0, right: 0, ask: mix(text.verses.map((v, i) => i)).slice(0, 10).map(i => ({ i, from: mix([text.verses[i].c, ...mix([...Array(18).keys()].map(c => c + 1).filter(c => c !== text.verses[i].c)).slice(0, 3)]) })) };
  if (here() === 'quiz') quizView(); else location.hash = 'quiz';
}
function quizView() {
  if (!quiz) return todayView();
  const q = quiz.ask[quiz.at];
  if (!q) { page(17, 'mid', back('today'), `<h1>${t('quiz')}</h1>`, `<p class="score"><b>${quiz.right}</b> / 10</p><p class="lead">${say2('score', quiz.right)}</p><button class="main-act" data-quiz="${quiz.kind}">${t('start')}</button>`); if (quiz.right > 6) petals(); return; }
  const c = text.verses[q.i].c, en = quiz.kind === 'en', body = (en ? text.verses[q.i].en : lines(q.i, quiz.kind)), told = q.said !== undefined;
  page(17, 'slim', back('today'), `<h1>${t('which')}</h1>`, `
  <div class="${en ? 'en' : 'sa'}" lang="${en ? 'en' : tag(quiz.kind)}" dir="ltr">${show(body)}</div>
  <div class="choose">${q.from.map(x => `<button data-pick="${x}"${told ? ' disabled' : ''}${told && x === c ? ' class="yes"' : told && x === q.said ? ' class="no"' : ''}><b>${x}</b> <span lang="${tag(me.script)}">${esc(name(x))}</span></button>`).join('')}</div>
  ${told ? `<p role="status">${q.said === c ? t('right') : `${t('wrong')} ${c}`} <a href="#${ref(text.verses[q.i])}">${ref(text.verses[q.i])}</a></p><button class="main-act" data-do="nextQ">${t('next')}</button>` : ''}`, `<span class="chip" dir="ltr">${quiz.at + 1} / 10</span>`);
}

// Draws the verse as a picture to share, in the look that is showing.
async function picture() {
  const i = index.get(me.at), v = text.verses[i], css = getComputedStyle(document.documentElement), ink = k => css.getPropertyValue(k).trim();
  const W = 1080, H = 1350, M = 80, sa = lines(i, me.script), all = [...sa, ...v.en].join(' ');
  await Promise.all([document.fonts.load('48px Verse', all), document.fonts.load('30px UI', 'Gita')]);
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d'), [deep, light] = WORLD[v.c], art = new Image();
  art.src = thumb(v.c); await art.decode();
  const fold = ls => ls.flatMap(l => { const who = l[0] === '@', out = []; let now = ''; for (const w of l.replace('@', '').replace(/ (?=[।॥|]+$)/, '\u00a0').split(' ')) { const tryIt = now ? now + ' ' + w : w; if (now && g.measureText(tryIt).width > W - 2 * M) { out.push([now, who]); now = w; } else now = tryIt; } return [...out, [now, who]]; });
  let k = 1.12, z, a, b, high; // one very long word makes only the verse smaller, not the English under it
  do {
    z = k -= .04; do { g.font = `${54 * z}px Verse`; a = fold(sa); } while (a.some(([l]) => g.measureText(l).width > W - 2 * M) && (z -= .02) > .3);
    g.font = `${36 * k}px Verse`; b = fold(v.en); high = a.length * 88 * z + 60 + b.length * 52 * k;
  } while (high >= H - 640 && k > .3);
  // The picture fills the top, and fades into the chapter's deep colour where the words are.
  const artH = Math.min(810, H - 130 - high), dark = `color-mix(in srgb, ${deep} 62%, #0d0806)`;
  g.fillStyle = dark; g.fillRect(0, 0, W, H);
  const up = Math.max(W / 800, artH / 600), w = 800 * up, h = 600 * up; g.drawImage(art, (W - w) / 2, (artH - h) / 2 > 0 ? 0 : (artH - h) / 2, w, h);
  g.fillStyle = dark; g.fillRect(0, artH, W, H - artH);
  for (let q = 0; q < 160; q++) { g.globalAlpha = (q / 160) ** 1.6; g.fillRect(0, artH - 160 + q, W, 1); } g.globalAlpha = 1;
  let y = artH + 30 + 40 * z;
  g.font = `${54 * z}px Verse`; for (const [l, who] of a) { g.fillStyle = who ? light : '#fff8ea'; g.fillText(l, M, y); y += 88 * z; }
  g.fillStyle = light; g.fillRect(M, y - 34 * z, 90, 5); y += 74 - 34 * z;
  g.font = `${36 * k}px Verse`; for (const [l, who] of b) { g.fillStyle = who ? light : '#fff8ea'; g.fillText(l, M, y); y += 52 * k; }
  g.font = '28px UI'; g.fillStyle = light; g.fillText(`Bhagavad Gita ${me.at} · Annie Besant, 1922`, M, H - 56);
  g.textAlign = 'right'; g.fillText('gita-learner.chandralanka.com', W - M, H - 56);
  return new Promise(done => c.toBlob(done, 'image/png'));
}
const saveAs = (blob, file) => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3); };

// Searching ignores accents, and "sh" counts as "s", so "Kurukshetra", "kuruksetra" and "kurukṣetra" find the same verses.
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/sh/g, 's').replace(/ch/g, 'c');
// The same Sanskrit word is written in more than one way: शान्ति and शांति, सञ्जय and संजय, యోగమ్ and యోగం, ধৰ্ম and ধর্ম.
// The letters of these scripts stand in the same order, so every script is read as Devanagari, with one spelling for all ways.
const INDIC = /[\u0900-\u0d7f]/, OTHERS = { '\u09ce': 'त्', '\u09f0': 'र', '\u09f1': 'व', '\u0b71': 'व', '\u0a70': 'ं', '\u0a71': '', '\u0d57': 'ौ', '\u0d7a': 'ण्', '\u0d7b': 'न्', '\u0d7c': 'र्', '\u0d7d': 'ल्', '\u0d7e': 'ळ्', '\u0d7f': 'क्' };
const spelt = s => s.normalize('NFC').replace(/[\u0980-\u0d7f]/g, c => OTHERS[c] ?? String.fromCharCode(0x900 + (c.charCodeAt(0) & 0x7f))).normalize('NFD')
  .replace(/[़ऽ\u200b-\u200d²³⁴’']/g, '').replace(/ँ/g, 'ं').replace(/ॐ/g, 'ओं').replace(/[ङञ]्(?=[क-ह])|ण्(?=[ट-ढ])|न्(?=[त-ध])|म्(?=[प-भ]|[^\p{L}\p{M}]|$)/gu, 'ं')
  .replace(/ं(?=[नम]्)/g, '').replace(/(र्[क-ह])्[क-ह]/g, (all, one) => all.endsWith(one.slice(-1)) ? one : all).replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
// आत्मा is joined to the word before it in the verse: महात्मा, नात्मानम्.
const SIGN = { 'आ': 'ा', 'इ': 'ि', 'ई': 'ी', 'उ': 'ु', 'ऊ': 'ू', 'ऋ': 'ृ', 'ए': 'े', 'ऐ': 'ै', 'ओ': 'ो', 'औ': 'ौ' };
const joined = (verse, w) => (w[0] === 'अ' ? ['अ', 'ो', 'े', 'ा'] : [w[0], SIGN[w[0]] ?? w[0]]).some(c => verse.includes(c + w.slice(1)));
let hay, shut, mine, asked = '';
// The digits of every script as 0 to 9. Each script's digits stand together, and its nought comes first.
const digits = s => s.replace(/\p{Nd}/gu, d => { let c = d.codePointAt(0), n = 0; while (n < 9 && /\p{Nd}/u.test(String.fromCodePoint(c - 1))) { c--; n++; } return n; });
const NUMBERS = 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
// "2.47", "2,47", "BG 2:47", "chapter 2 verse 47", "2.47-48", "chapter 2". Null when it is not a place.
function place(q) {
  // "12th chapter" and "verse 47 of chapter 2"
  q = digits(q).trim().replace(/(\d)(?:st|nd|rd|th)\b/gi, '$1').replace(/^(?:the )?(\d+) chapter$/i, 'chapter $1').replace(/^(?:verses?|shlokas?|slokas?)[ .]+(?=\d+[ .:\/-]\d)/i, '').replace(/^(?:verse|shloka|sloka) (\d+),?(?: (?:of|in|from))? chapter (\d+)$/i, '$2.$1');
  const m = /^(?:(?:bhagavad[ -]?)?gita|bg)?[ .,]*(chapter|adhyaya|ch|c)?[ .]*(\d+)(?:[ .:,|/-]*(?:verses?|shlokas?|slokas?|vs?)?[ .:]*(\d+)(?: ?(?:-|–|to) ?(?:\d+[.:])?(\d+))?)?[ .]*$/i.exec(digits(q).replace(/\b(chapter|adhyaya|ch|verse)s? ([a-z]+)/gi, (all, a, n) => (n = NUMBERS.indexOf(n.toLowerCase())) < 0 ? all : `${a} ${n + 1}`));
  if (!m || !+m[2]) return null;
  if (!m[1] && !m[3] && +m[2] > 18) return null;
  const all = text.verses.map(ref).filter(k => k.startsWith(`${+m[2]}.`));
  return m[3] ? all.filter(k => { const v = +k.split('.')[1]; return v >= +m[3] && v <= Math.max(+m[3], +(m[4] || 0)); }) : all;
}
const SMALL = new Set('a an the of to in on and or is are was be not no for with by from that this what how does do can cannot who about verse verses where when'.split(' '));
// Another spelling of the same Sanskrit: "vishwaroop", "yagya", "ashwattha", "kaala".
const loose = s => s.replace(/w/g, 'v').replace(/oo/g, 'u').replace(/ee/g, 'i').replace(/aa/g, 'a').replace(/gy/g, 'jn').replace(/th/g, 't').replace(/mny/g, 'ny');
// Words people look for that this old translation doesn't use, and what it says instead.
const INSTEAD = new Map(`detach nonattach non-attach:unattach|without attachment|dispassion|relinquish|renounc
reincarnat rebirth afterlife:birth|reborn|born again|worn-out
stress worr anxi depress sad:anxiet|despond|deject|griev|grief|sorrow|sadness
charit donat generous:gift|alms
universal cosmic:divine|universe|world
cloth dress:garment|cloth
nonviolen non-violen violen:harmless|injur
money rich:wealth|riches|gold
hanuman monkey:an ape
happ joy:happ|joy|bliss|pleasure|delight
sorrow suffer:sorrow|pain|grief|griev
work job career:work|action
reward result outcome expect:fruit
jealous:envy
ego arrogan pride:egois|pride|arrogan|conceit
patien toleran:forgiv|endure
focus concentrat attent:concentrat|one-pointed|fixed|intent
laz procrast:sloth|indolen|slothful|procrast
control:control|restrain|curb|subdu|master
murder kill die dead dying:slay|slain|kill|dead|dying|die|death|perish
cut:cleave|cleav
salvation enlighten freedom free:liberat|freed|nirvana|illumin
sex celiba:brahmachar|continence|lust
fate destin:ordain|fated|nature
brav hero:prowess|courage|valiant|hero|brave
afraid scar:fear
honest:truth|uprightness|straightforward
kind:compassion|gentle|friendly|harmless
honor respect:honour|respect|reveren
color:colour
labor:labour
favor:favour
hopeless despair:despond|despair|deject
parent:father|mother
ill disease:sick
sea:ocean
star:asterism
pray:pray|worship|ador
posture asana sit:seat|sit
avatar incarnat:born|birth
decline:decay
never:not|never|nor
charioteer:chariot
relative:kinsm|relative|kindred
mistake sin:sin|evil|error
quiet silen:silen|quiet|tranquil|seren
balance balanced equal:balanced|equal|equilibrium|same
greed:greed|covet
leader:best|leader|great man
teach teacher:teach|guru
diet vegetarian:food|foods`.split('\n').flatMap(l => { const [from, to] = l.split(':'); return from.split(' ').map(w => [plain(w), to.split('|').map(plain)]); }));
// The word itself and what stands for it. "worried" and "worries" find "worr".
const meant = w => { for (let n = w.length; n > 1; n--) { const to = INSTEAD.get(w.slice(0, n)); if (to && (n > 3 || w.length - n < 2)) return [w, ...to]; } return [w]; };
// The known word that a misspelled one stands for: one letter too many, missing, swapped or wrong, two in a long word.
function nearest(w, known) { const most = w.length > 7 ? 2 : w.length > 3 ? 1 : 0; let best = w, least = most + 1; for (const k of known) { if (k.length < 4 || k[0] !== w[0] || Math.abs(k.length - w.length) > most) continue; let before = [], last = Array.from({ length: k.length + 1 }, (_, i) => i); for (let i = 1; i <= w.length; i++) { const now = [i]; for (let j = 1; j <= k.length; j++) now[j] = Math.min(last[j] + 1, now[j - 1] + 1, last[j - 1] + (w[i - 1] === k[j - 1] ? 0 : 1), i > 1 && j > 1 && w[i - 1] === k[j - 2] && w[i - 2] === k[j - 1] ? before[j - 2] + 1 : 9); [before, last] = [last, now]; } if (last[k.length] < least) [best, least] = [k, last[k.length]]; } return best; }
let vocab;
function searchView() {
  page(cOf(me.at), 'slim', '<span></span>', `<h1>${t('search')}</h1>`, `<input type="search" aria-label="${t('search')}" placeholder="${t('find')}" value="${esc(asked)}" autocomplete="off"><div id="found"></div>`);
  find(asked);
}
async function find(q) {
  asked = q; q = q.trim().normalize();
  const box = $('#found');
  if (!q) { box.innerHTML = me.saved.length ? `<h2>${t('saved')}</h2><ul class="list">${me.saved.filter(k => index.has(k)).map(k => rowOf(k)).join('')}</ul>` : ''; return; }
  const at = place(q);
  if (at) { box.innerHTML = at.length ? `<ul class="list">${at.map(k => rowOf(k)).join('')}</ul>` : `<p class="soft">${t('nothing')}</p>`; return; }
  await needScript('roman');
  const close = x => x.replace(/[^\p{L}\p{M}]/gu, '');
  hay ??= text.verses.map((v, i) => plain([...v.sa, ...lines(i, 'roman'), ...v.en].join(' '))); shut ??= hay.map(close);
  if (mine?.script !== me.script) { const all = me.script === 'devanagari' ? hay.map(() => '') : text.verses.map((v, i) => lines(i, me.script).join(' ').normalize()); mine = { script: me.script, all, shut: all.map(close), spelt: text.verses.map((v, i) => spelt(v.sa.join(' ') + (all[i] && ' | ' + all[i]))) }; }
  let p = plain(q), first = p;
  const own = i => mine.all[i], look = fits => text.verses.map((v, i) => i).filter(fits);
  const starts = (h, w) => { for (let n = h.indexOf(w); n >= 0; n = h.indexOf(w, n + 1)) if (!n || !/[a-z]/.test(h[n - 1])) return n; return -1; };
  const whole = () => look(i => hay[i].includes(p) || own(i).includes(q));
  let hits = whole();
  if (!hits.length && /^[a-z]{5,}$/.test(p)) { p = first = p.replace(/[aeiou]+$/, ''); hits = whole(); } // Kurukshetra is kurukṣetre in the verse
  const words = q.split(/[^\p{L}\p{M}\p{N}]+/u).filter(w => w && !SMALL.has(w.toLowerCase()));
  if (!hits.length && p.length > 6) { const c = close(p), o = close(q); hits = look(i => shut[i].includes(c) || mine.shut[i].includes(o)); } // karmanye vadhikaraste is one word there
  if (!hits.length && words.length) { first = plain(words[0]); hits = look(i => words.every(w => { const x = plain(w); return x.length > 3 ? hay[i].includes(x) || own(i).includes(w) : starts(hay[i], x) >= 0 || own(i).includes(w); })); }
  if (!hits.length && INDIC.test(q)) {
    const w = spelt(q), one = w.replace(/ /g, ''), tight = i => mine.spelt[i].replace(/ /g, '');
    for (const fits of [i => mine.spelt[i].includes(w), i => one.length > 3 && tight(i).includes(one), i => w.split(' ').every(x => mine.spelt[i].includes(x)), i => w.split(' ').every(x => joined(mine.spelt[i], x.replace(/^(.{3,})ं$/, '$1'))) ]) if (w && !hits.length) hits = look(fits);
  }
  let near = null;
  if (!hits.length && p.length > 3) { const h = loose(p); if (h !== p || /t|ny/.test(h)) for (const x of [h, h.replace(/m$/, '')]) if (!hits.length) hits = look(i => loose(hay[i]).includes(x)); }
  if (!hits.length && words.length) {
    // The same thing in other words, or else the verses that hold the most of what was asked.
    if (!vocab) { const often = new Map(); for (const h of hay) for (const w of h.split(/[^a-z]+/)) often.set(w, (often.get(w) ?? 0) + 1); vocab = [...[...often].sort((a, b) => b[1] - a[1]).map(([w]) => w), ...INSTEAD.keys()]; }
    const known = w => meant(w).some(x => hay.some(h => starts(h, x) >= 0)), right = w => known(w) || !/^[a-z]+$/.test(w) ? w : nearest(w, vocab);
    const ways = words.map(w => meant(right(plain(w)))), held = i => ways.map(all => all.find(w => starts(hay[i], w) >= 0)).filter(Boolean);
    near = hay.map((_, i) => held(i));
    const most = Math.max(...near.map(h => h.length));
    if (most) hits = look(i => near[i].length === most);
  }
  // A word that begins so comes before one that only holds it: "eat" before "great".
  if (!near && /^[a-z]/.test(first)) hits = [...hits.filter(i => starts(hay[i], first) >= 0), ...hits.filter(i => starts(hay[i], first) < 0)];
  if (asked.trim().normalize() !== q || !$('#found')) return;
  const row = i => {
    const v = text.verses[i], en = v.en.filter(l => l[0] !== '@').join(' '), s = plain(en), it = near?.[i][0] ?? first, at = starts(s, it) >= 0 ? starts(s, it) : s.indexOf(it), from = Math.max(0, at - 50);
    return `<li><a class="row" href="#${ref(v)}"><b>${ref(v)}</b><span><i lang="${tag(me.script)}" dir="ltr">${esc(lines(i, me.script).find(l => l[0] !== '@'))}</i><small lang="en" dir="ltr">${from ? '…' : ''}${esc(en.slice(from, from + 130))}${from + 130 < en.length ? '…' : ''}</small></span></a></li>`;
  };
  const some = from => hits.slice(from, from + 60).map(row).join('');
  box.innerHTML = hits.length ? `<p class="soft small">${hits.length}</p><ul class="list">${some(0)}</ul>` : `<p class="soft">${t('nothing')}</p>`;
  // The rest of a long list comes as its end comes near.
  const list = $('#found ul');
  if (hits.length > 60) new IntersectionObserver(([e], eye) => {
    if (!list.isConnected) return eye.disconnect();
    if (!e.isIntersecting) return;
    eye.disconnect(); list.insertAdjacentHTML('beforeend', some(list.children.length));
    if (list.children.length < hits.length) eye.observe(list.lastElementChild);
  }, { rootMargin: '600px' }).observe(list.lastElementChild);
}
function aboutView() {
  inner(t('about'), `<div class="prose" lang="en" dir="ltr">
  <p>The Sanskrit and English come from Annie Besant’s <i>Bhagavad-Gita</i>, 4th edition (1922), which is in the public domain in the United States. The transcription is by the volunteers of <a href="https://en.wikisource.org/wiki/Bhagavad-Gita_(Besant_4th)">Wikisource</a>.</p>
  <p>We compared every verse with two other copies of the Sanskrit. Where both agreed against this edition we looked at the difference, and mostly followed them. Those verses are listed in the project’s notes.</p>
  <h2>Under each verse</h2>
  <p>These are older published books, free to use because of their age. They were read from scanned pages and corrected, but small mistakes may remain.</p>
  <ul class="plain"><li><b>Word meanings:</b> Annie Besant and Bhagavan Das, 1905 (<a href="https://archive.org/details/bhagavadgitawith00londiala">scan</a>). Long words are explained part by part, in the order of the Sanskrit.</li>
  <li><b>Commentary:</b> Shankara, translated by Alladi Mahadeva Sastri, 1901 (<a href="https://archive.org/details/bhagavadgitawith00maharich">scan</a>). It starts at 2.10, and a few later verses have none. It gives one school’s reading, Advaita, and other schools read some verses differently.</li>
  <li><b>Hindi:</b> Lakshman Narayan Garde, 1912 (<a href="https://archive.org/details/in.ernet.dli.2015.404397">scan</a>). It explains as it retells, so it says more than the verse does. A Hindi reader has not checked our copy yet.</li>
  <li><b>Tamil:</b> Subramania Bharati, who died in 1921 (<a href="https://ta.wikisource.org/wiki/%E0%AE%AA%E0%AE%BE%E0%AE%B0%E0%AE%A4%E0%AE%BF%E0%AE%AF%E0%AE%BE%E0%AE%B0%E0%AE%BF%E0%AE%A9%E0%AF%8D_%E0%AE%AA%E0%AE%95%E0%AE%B5%E0%AE%A4%E0%AF%8D_%E0%AE%95%E0%AF%80%E0%AE%A4%E0%AF%88_%E0%AE%AE%E0%AF%8A%E0%AE%B4%E0%AE%BF%E0%AE%AA%E0%AF%86%E0%AE%AF%E0%AE%B0%E0%AF%8D%E0%AE%AA%E0%AF%8D%E0%AE%AA%E0%AF%81">Wikisource</a>). It matches the <a href="https://projectmadurai.org/pm_etexts/utf8/pmuni0529.html">Project Madurai</a> copy in every verse. A Tamil reader has not checked our copy yet.</li>
  <li><b>Telugu:</b> Taduri Lakshminarasimha Raya, 1911 (<a href="https://te.wikisource.org/wiki/%E0%B0%86%E0%B0%82%E0%B0%A7%E0%B1%8D%E0%B0%B0_%E0%B0%AD%E0%B0%97%E0%B0%B5%E0%B0%A6%E0%B1%8D%E0%B0%97%E0%B1%80%E0%B0%A4">Wikisource</a>). It is a poem in metre, so words can break across lines. A Telugu reader has not checked our copy yet.</li></ul>
  <h2>Explore</h2>
  <ul class="plain"><li><b>Three teachers:</b> Shankara as above; Ramanuja, translated by A. Govindacharya, 1898; Madhva’s school, from S. Subba Rau, 1906. The passages were checked against photos of the printed pages. They are short extracts, chosen by us.</li>
  <li><b>Echoes:</b> George C. O. Haas matched the Gita with the Upanishads in 1922 (<a href="https://archive.org/details/jstor-593610">article</a>). The repeated lines were found by a program.</li>
  <li><b>Rhythm:</b> worked out by a program from the Roman letters.</li>
  <li><b>The poem:</b> Edwin Arnold, <i>The Song Celestial</i>, 1885 (<a href="https://www.gutenberg.org/ebooks/2388">Project Gutenberg</a>, compared with Wikisource).</li>
  <li><b>Who is who, and how the Gita travelled:</b> written for this app. Each date in the history links to its source.</li></ul>
  <p>These books keep the wording of their time, including on caste and on women. We have not changed it.</p>
  <h2>Numbers and scripts</h2>
  <p>This is the 701-verse numbering, in which chapter 13 opens with Arjuna’s question. Many editions leave that verse out, so their numbers in chapter 13 are one lower.</p>
  <p>The other scripts are the same Sanskrit written in different letters by a program. They are not translations, and native readers have not checked them yet.</p>
  <p>Each chapter’s picture is drawn from an image in its own verses, except the peacock feathers of chapter 12, which stand for Krishna. The words under each picture link to the verse.</p>
  <p>There is no recording of a reciter yet. “Listen” uses your device’s own voice, so do not learn pronunciation from it.</p>
  <p>Your notes, saved verses and review list stay on this device.</p>
  <h2>Made by Chandra Lanka</h2>
  <p class="links"><a href="https://chandralanka.com/#gita-learner">chandralanka.com</a><a href="https://techknowen.com">techknowen.com</a><a href="https://ajnacs.com">ajnacs.com</a><a href="https://vratha.chandralanka.com">Ganapati Vratha</a><a href="https://github.com/chandra-79/gita-learner">Code on GitHub</a></p></div>`);
}

// An Indian voice reads the Devanagari. Without one, an English voice reads the Roman letters, which is rougher.
const deva = () => speechSynthesis.getVoices().find(v => /^(sa|hi|mr)(?![a-z])/i.test(v.lang));
const english = () => ['en-IN', 'en'].map(l => speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').startsWith(l))).find(Boolean);
const voice = () => 'speechSynthesis' in window && (deva() ?? (scripts.roman && english()));
let nudge, spoken; // Held here, or a browser may forget the words and never say that they ended.
function listen(id) {
  clearInterval(nudge);
  if (speechSynthesis.speaking) return speechSynthesis.cancel();
  const v = voice(), i = index.get(id); if (!v) return;
  const words = lines(i, deva() ? 'devanagari' : 'roman').join(' , ').replace(/[@।॥|]/g, ' ').replace(/[ऽ'’]/g, ''), u = new SpeechSynthesisUtterance(words);
  u.voice = v; u.lang = v.lang.replace('_', '-'); // Android writes hi_IN
  u.rate = me.rate ?? .7; spoken = u; u.onend = u.onerror = () => { if (spoken === u) clearInterval(nudge); };
  speechSynthesis.speak(u); say(t('device'));
  if (!v.localService && !/Android/.test(navigator.userAgent)) nudge = setInterval(() => { speechSynthesis.pause(); speechSynthesis.resume(); }, 1e4); // Chrome on a computer falls silent after about 15 seconds otherwise; on Android a pause would end it
}

let installer;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; });

const RELEASE = '3.2.32', RATES = [.5, .7, 1], usual = l => l === 'en' ? 'devanagari' : LANGS[l][1];
// Fills the sheet. Short messages move into it while it is open, because the page behind it is covered.
function openSheet(html, kind = '') { const note = $('#say'); sheet.className = kind; sheet.innerHTML = html; sheet.append(note); if (!sheet.open) sheet.showModal(); }
sheet.addEventListener('close', () => { document.body.append($('#say')); sheet.className = ''; sheet.removeAttribute('aria-labelledby'); });
function sample() {
  const i = index.get(me.at) ?? 0, first = ls => esc(ls.find(l => l[0] !== '@').replace(/ (?=[।॥|]+$)/, '\u00a0')), also = me.second && me.second !== me.script;
  return `<div class="sa" lang="${tag(me.script)}" dir="ltr"><p>${first(lines(i, me.script))}</p></div>${also ? `<div class="also" lang="${tag(me.second)}" dir="ltr"><p>${first(lines(i, me.second))}</p></div>` : ''}<div class="en" lang="en" dir="ltr"><p>${first(text.verses[i].en)}</p></div>`;
}
const percent = () => `${Math.round(me.size * 100)}%`;
function settings() {
  const pick = (k, label, opts) => `<label>${label}<select data-set="${k}">${opts.map(([v, n, l]) => `<option value="${v}"${l ? ` lang="${l}"` : ''}${String(me[k]) === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
  const choice = (k, label, now, opts) => `<fieldset><legend>${label}</legend><div class="seg">${opts.map(([v, n]) => `<label><input type="radio" name="${k}" data-set="${k}" value="${v}"${now === v ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>`;
  const line = (k, label = t(k), more = '') => `<button class="line" data-do="${k}"${more}>${label}</button>`, group = (label, body) => `<section class="set"><h3>${label}</h3>${body}</section>`;
  const all = Object.entries(SCRIPTS).map(([k, [n, l]]) => [k, n, l]), least = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = [say2('read701', Object.keys(me.read).length), `${t('saved')}: ${me.saved.length}`, `${t('review')}: ${Object.keys(me.learn).length}`, `${t('note')}: ${Object.keys(me.notes).length}`];
  openSheet(`<div class="top"><h2 id="setTitle">${t('settings')}</h2><button data-do="close">${t('close')}</button></div><div class="sets"><div>
  ${group(t('reading'), `${pick('lang', t('language'), Object.entries(LANGS).map(([k, [n]]) => [k, n, k]))}${me.lang === 'en' ? '' : `<p class="soft small">${t('draft')}</p>`}
  ${pick('script', t('script'), all)}${pick('second', t('second'), [['', t('none')], ...all.filter(([k]) => k !== me.script)])}
  <label class="size"><span>${t('size')}<output>${percent()}</output></span><span class="slide" dir="ltr"><b aria-hidden="true">A</b><input type="range" min="0.8" max="1.6" step="0.1" value="${me.size}" data-set="size" aria-valuetext="${percent()}"><b aria-hidden="true">A</b></span></label>
  <div class="sample">${sample()}</div>`)}</div><div>
  ${group(t('look'), `${choice('look', '', me.look, [['auto', t('auto')], ['day', t('day')], ['night', t('night')]]).replace('<legend></legend>', `<legend class="skip">${t('look')}</legend>`)}
  <label class="switch"><span>${t('moving')}</span><input type="checkbox" role="switch" data-set="moving"${least || me.still ? '' : ' checked'}${least ? ' disabled' : ''}></label>`)}
  ${voice() ? group(t('listen'), `${choice('rate', t('voiceSpeed'), String(me.rate ?? .7), RATES.map(r => [String(r), `<bdi>${r}×</bdi>`]))}<button class="soft-act" data-do="tryVoice">${ic('listen')}${t('listen')}</button>`) : ''}
  ${group(t('myData'), `<p class="small">${count.shift()}<br>${count.join(' · ')}</p>${line('backup')}${line('restore')}${line('erase')}<input type="file" accept="application/json,.json" hidden>`)}
  ${group(t('app'), `${matchMedia('(display-mode: standalone)').matches ? '' : line('install')}${line('tour')}${matchMedia('(pointer: fine)').matches ? line('keys') : ''}${line('gita')}${line('about')}<p class="small soft" lang="en" dir="ltr">Gita Learner ${RELEASE}</p>`)}</div></div>`, 'wide');
  sheet.setAttribute('aria-labelledby', 'setTitle');
}
async function set(k, v) {
  if (k === 'moving') { me.still = !v; keep(); dress(); return; }
  if (k === 'rate') { me.rate = RATES.includes(+v) ? +v : .7; keep(); if (window.speechSynthesis?.speaking) { speechSynthesis.cancel(); clearInterval(nudge); } return; }
  if (k === 'size') { me.size = +v; keep(); dress(); const o = sheet.querySelector('.size output'); if (o) { o.textContent = percent(); sheet.querySelector('[data-set=size]').setAttribute('aria-valuetext', percent()); } return; }
  if (k === 'look') { me.look = v; keep(); dress(); share(v); return; }
  const next = { ...me, [k]: v }; let missing;
  if (k === 'lang' && me.script === usual(me.lang)) next.script = usual(v); // a script the reader chose stays
  if (next.second === next.script) next.second = '';
  for (const x of ['script', 'second']) try { await needScript(next[x]); } catch { next[x] = me[x]; missing = 1; } // offline and not kept yet
  if (next.second === next.script) next.second = '';
  if (k !== 'lang' || next.script !== me.script) delete me.want;
  for (const x of ['lang', 'script', 'second']) me[x] = next[x];
  keep(); dress(); route();
  if (sheet.open) { const y = sheet.scrollTop; settings(); sheet.scrollTop = y; sheet.querySelector(`[data-set=${k}]`)?.focus({ preventScroll: true }); }
  if (missing) say(t('needNet'), 6000);
}
// Day or night is shared with the other chandralanka.com pages. "Automatic" follows this device, so it leaves nothing behind for them.
const share = v => { document.cookie = `mode=${v === 'day' ? 'light' : 'dark'}; Max-Age=${v === 'auto' ? 0 : 31536000}; Path=/; SameSite=Lax${location.hostname.endsWith('chandralanka.com') ? '; Domain=chandralanka.com; Secure' : ''}`; };
function eraseAsk() {
  openSheet(`<div class="top"><h2 id="setTitle">${t('erase')}</h2><button data-do="settings">${t('back')}</button></div><p>${t('eraseAsk')}</p><button class="line" data-do="backup">${t('backup')}</button><button class="line danger" data-do="eraseNow">${t('erase')}</button>`);
  sheet.querySelector('[data-do=settings]').focus();
}
function eraseNow() {
  for (const k of ['read', 'saved', 'notes', 'learn', 'days', 'seen', 'row', 'best', 'plan', 'open']) delete me[k];
  Object.assign(me, { at: '1.1', read: {}, saved: [], notes: {}, learn: {}, days: {}, seen: [], row: { n: 0, last: 0 }, best: 0 });
  clearTimeout(reading); unread.clear(); step = 0; shown.clear();
  try { ['bookmarks', 'notes', 'progress', 'streak', 'reading_days', 'history'].forEach(k => localStorage.removeItem('gita_' + k)); } catch {} // from the earlier version
  keep(); location.hash = 'today'; route(); settings(); sheet.querySelector('[data-do=erase]').focus(); say(t('erased'));
}
function bringBack(d) { // a copy from this version, or an Export file from the earlier one
  if (!d || typeof d !== 'object' || !['saved', 'bookmarks', 'notes', 'learn', 'read', 'progress'].some(k => d[k] && typeof d[k] === 'object')) throw new Error('not a copy');
  const good = k => index.has(k), was = k => String(k).replace('_', '.');
  const isNew = !me.saved.length && ![me.notes, me.learn].some(o => Object.keys(o).length) && Object.keys(me.read).length < 4; // a phone that hardly knows anyone yet
  me.saved = [...new Set([...me.saved, ...(d.saved ?? d.bookmarks ?? []).map(was).filter(good)])];
  for (const [k, n] of Object.entries(d.notes ?? {})) if (good(was(k)) && typeof n === 'string') { const o = me.notes[was(k)]; if (!o?.includes(n.trim())) me.notes[was(k)] = !o || n.includes(o.trim()) ? n : `${o}\n${n}`; } // two different notes are both kept
  for (const [k, l] of Object.entries(d.learn ?? {})) if (good(k) && GAPS[l?.box] && Number.isFinite(l.due) && !(me.learn[k]?.box >= l.box)) me.learn[k] = { box: l.box, due: l.due };
  for (const k of Object.keys(d.read ?? d.progress ?? {})) if (good(was(k))) me.read[was(k)] = 1;
  if (d.row?.last > me.row.last && Number.isInteger(d.row.n)) me.row = { n: d.row.n, last: d.row.last };
  for (const k of Object.keys(d.days ?? {})) if (/^\d+$/.test(k)) me.days[k] = 1;
  let end = today(), n = 0; if (!me.days[end]) end--; while (me.days[end - n]) n++; // the days of both together may join up
  if (n > rowNow()) me.row = { n, last: end };
  me.best = Math.max(me.best, me.row.n);
  if (Number.isInteger(d.best)) me.best = Math.max(me.best, d.best);
  if (Object.hasOwn(PLANS, d.plan ?? '')) me.plan ??= d.plan;
  const seen = [...me.seen, ...(Array.isArray(d.seen) ? d.seen.filter(x => good(x?.[0]) && Number.isFinite(x[1])) : [])].sort((a, b) => b[1] - a[1]);
  me.seen = seen.filter(([k], i) => seen.findIndex(([x]) => x === k) === i).slice(0, 50);
  if (isNew) for (const k of ['at', 'size', 'look', 'still', 'rate', 'open']) { const v = mended({ [k]: d[k] })[k]; if (d[k] !== undefined && v === d[k] && (k !== 'at' || good(v)) && (k !== 'look' || ['auto', 'day', 'night'].includes(v)) && (k !== 'still' || typeof v === 'boolean') && (k !== 'rate' || RATES.includes(v))) me[k] = v; }
  keep();
  return isNew;
}

const here = () => { const h = location.hash.slice(1); try { return decodeURIComponent(h); } catch { return h; } }; // a link cut off halfway still opens the app
let last, fresh;
function route() {
  if (!text) return;
  const h = here(), [a, b] = h.split('/'), changed = last !== h;
  if (changed) { step = 0; shown.clear(); hush(); window.speechSynthesis?.cancel(); clearInterval(nudge); }
  last = h; let tab = 'read', title = 'Gita Learner';
  if (Object.hasOwn(EX.PAGE, a)) { nav('today'); openPage(a, h.slice(a.length + 1), h, changed); return; }
  if (Object.hasOwn(PAGES, a)) { tab = 'today'; PAGES[a](); title = $('h1').textContent; }
  else if (a === 'today' || a === 'plan' || a === 'quiz') { tab = 'today'; a === 'plan' ? planView(b) : a === 'quiz' ? quizView() : todayView(); }
  else if (a === 'recite') { tab = 'recite'; reciteView(b); } else if (a === 'review') { tab = 'review'; reviewView(); }
  else if (a === 'search') { tab = 'search'; searchView(); } else if (a === 'chapters') chaptersView(); else if (a === 'chapter' && WORLD[+b]) chapterView(+b); else if (a === 'about') aboutView();
  else { const i = index.get(a) ?? index.get(a + '.1') ?? index.get(me.at) ?? 0; readView(i); title = `Gita ${ref(text.verses[i])}`; }
  document.title = title; nav(tab); if (changed) arrive(a);
}
// The Explore pages read their data first, so they arrive a moment later.
async function openPage(a, b, h, changed) {
  try { await EX.PAGE[a](b); } catch { if (here() === h) { inner(t(a === 'word' ? 'wordbook' : a), `<p class="lead">${t('offline')}</p>`); } }
  if (here() !== h) return route();
  document.title = $('h1')?.textContent ?? 'Gita Learner'; if (changed) arrive(a);
}
function arrive(a) {
  main.classList.remove('fresh'); void main.offsetWidth; main.classList.add('fresh'); clearTimeout(fresh); fresh = setTimeout(() => main.classList.remove('fresh'), 1200);
  scrollTo(0, 0); if (document.activeElement !== document.body) main.focus({ preventScroll: true }); if (a === 'search') $('input[type=search]').focus();
}
const current = () => here().startsWith('recite/') ? here().slice(7) : here() === 'review' ? main.dataset.id : me.at;

const DO = {
  settings, erase: eraseAsk, eraseNow, tryVoice: () => listen(me.at), keys: () => { sheet.close(); location.hash = 'keys'; }, close: () => sheet.close(), about: () => { sheet.close(); location.hash = 'about'; }, gita: () => { sheet.close(); location.hash = 'gita'; },
  tour: () => { stop = 0; tour(); }, tourNext: () => { stop++; tour(); }, tourBack: () => { stop--; tour(); },
  install: async () => { sheet.close(); if (!installer) { say(t('installHow'), 7000); return; } const e = installer; installer = null; await e.prompt(); },
  read: () => { const k = me.at; if (me.read[k]) { delete me.read[k]; unread.add(k); keep(); } else markRead(k, true); route(); $('[data-do=read]').focus(); },
  save: () => { const k = me.at; me.saved = me.saved.includes(k) ? me.saved.filter(x => x !== k) : [...me.saved, k]; keep(); route(); $('[data-do=save]').focus(); },
  note: b => { const n = $('.note'); n.hidden = !n.hidden; b.setAttribute('aria-expanded', !n.hidden); if (!n.hidden) n.focus(); },
  share: async () => {
    const i = index.get(me.at), url = `${location.origin}${location.pathname}#${me.at}`, body = `${lines(i, me.script).map(l => l.replace('@', '')).join('\n')}\n\n${text.verses[i].en.map(l => l.replace('@', '')).join('\n')}\n(Gita ${me.at}, tr. Annie Besant)`;
    try { if (navigator.share) await navigator.share({ text: body, url }); else { await navigator.clipboard.writeText(`${body}\n${url}`); say(t('copied')); } } catch (e) { if (e.name !== 'AbortError') say(url, 7000); }
  },
  sharePage: async () => {
    const url = `${location.origin}${location.pathname}${location.hash}`;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) try { return await navigator.share({ title: document.title, url }); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); say(t('copied')); } catch { say(url, 7000); }
  },
  listen: () => listen(current()), beat: b => playBeat(b, { play: t('play'), stop: t('stop') }),
  hide: () => { step++; shown.clear(); reciteView(current()); ($('[data-do=hide]') ?? $('[data-grade]')).focus(); },
  all: () => { if (here() === 'review') { for (let k = 0; k < 60; k++) shown.add(k); reviewView(); } else { step = 0; shown.clear(); reciteView(current()); } },
  backup: () => saveAs(new Blob([JSON.stringify(me, null, 1)], { type: 'application/json' }), 'gita-learner.json'),
  image: async () => {
    const blob = await picture(), file = new File([blob], `gita-${me.at}.png`, { type: 'image/png' });
    try { if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; }
    saveAs(blob, file.name);
  },
  nextQ: () => { quiz.at++; quizView(); scrollTo(0, 0); main.focus({ preventScroll: true }); },
  restore: () => sheet.querySelector('[type=file]').click(),
};
document.addEventListener('toggle', e => { const k = e.target.dataset?.part; if (k && e.target.isConnected && e.target.open !== (me.open?.[k] ?? k === me.lang)) { me.open = { ...me.open, [k]: e.target.open }; keep(); } }, true);
let pressedOn = null; // words chosen by dragging can end outside the sheet, which is no click outside it
document.addEventListener('pointerdown', e => { pressedOn = e.target; }, true);
document.addEventListener('click', e => {
  if (e.target === sheet) { if (pressedOn === sheet) sheet.close(); return; }
  if (e.target.closest('.skip')) { e.preventDefault(); main.focus(); return; } // stays on this page
  if (e.target.closest('[rel=next], [rel=plan]') && $('main [data-do=read]')) markRead(me.at); // only from a verse, not from a chapter or poem page
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.do) DO[b.dataset.do](b);
  else if (b.dataset.word) { shown.add(+b.dataset.word); here() === 'review' ? reviewView() : reciteView(current()); ($('.w.off') ?? $('[data-do=hide], [data-grade]'))?.focus(); }
  else if (b.dataset.quiz) startQuiz(b.dataset.quiz);
  else if (b.dataset.pick) { const q = quiz.ask[quiz.at]; q.said = +b.dataset.pick; if (q.said === text.verses[q.i].c) quiz.right++; active(); keep(); quizView(); $('[data-do=nextQ]').focus(); }
  else if (b.dataset.grade) grade(current(), +b.dataset.grade);
});
document.addEventListener('change', async e => {
  if (e.target.type === 'file') { try { const d = JSON.parse(await e.target.files[0].text()), isNew = bringBack(d); sheet.close(); dress(); route();
    if (isNew && LANGS[d.lang]) for (const k of ['lang', 'script', 'second']) if (k === 'lang' ? me.lang !== d.lang : (SCRIPTS[d[k]] || k === 'second' && d[k] === '') && me[k] !== d[k]) await set(k, d[k]);
    say(t('restored')); } catch { say(t('badFile'), 6000); } e.target.value = ''; }
  else if (e.target.dataset.set) set(e.target.dataset.set, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
});
document.addEventListener('input', e => {
  if (e.target.dataset.set === 'size') return set('size', e.target.value);
  if ('words' in e.target.dataset) EX.PAGE.wordbook.find(e.target.value);
  else if (e.target.type === 'search') find(e.target.value);
  else if (e.target.classList.contains('note')) { const v = e.target.value.trim(); if (v) me.notes[me.at] = e.target.value; else delete me.notes[me.at]; keep(); }
});
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || sheet.open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  // Hindi, Telugu or Russian keyboards have no a to z, so there the place of the key counts.
  const letter = (/^[\u0370-\u1fff]/.test(e.key) && /^Key(.)$/.exec(e.code)?.[1] || e.key).toLowerCase();
  const key = { r: 'read', b: 'save', n: 'note', l: 'listen' }[letter], go = { p: 'today', '?': 'keys' }[letter];
  if (e.repeat && !e.key.startsWith('Arrow')) return; // held a moment too long is still one press
  if (key) { const b = $(`main [data-do=${key}]`); if (b) { e.preventDefault(); b.click(); } }
  else if (letter === 'a') { me.size = me.size >= 1.6 ? .8 : Math.round((me.size + .2) * 10) / 10; keep(); dress(); }
  else if (letter === 'q') startQuiz(me.lang === 'en' ? 'en' : me.script);
  else if (go) location.hash = go;
  else if (e.key === '/') { e.preventDefault(); location.hash = 'search'; }
  else if (e.key === 'ArrowRight') $('[rel=next]')?.click(); else if (e.key === 'ArrowLeft') $('[rel=prev]')?.click();
});
let x0, y0; // a swipe is one finger on a page at its normal size, not a pinch or a look around a zoomed page
main.addEventListener('touchstart', e => { [x0, y0] = e.touches.length > 1 || (window.visualViewport?.scale ?? 1) > 1.05 || /INPUT|TEXTAREA/.test(e.target.tagName) ? [] : [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
main.addEventListener('touchend', e => { if (x0 === undefined) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 70 && Math.abs(dy) < 40 && !getSelection().toString()) $(dx < 0 ? '[rel=next]' : '[rel=prev]')?.click(); }, { passive: true });
addEventListener('hashchange', route);
// Another tab saved something: take it over, so that this tab does not write its older copy back.
let behind = false;
const takeOver = raw => { if (raw) try { const d = JSON.parse(raw); for (const k of ['read', 'saved', 'notes', 'learn', 'days', 'seen', 'row', 'best']) if (d[k] !== undefined) me[k] = d[k]; behind = true; } catch {} };
addEventListener('storage', e => { if (e.key === 'gita') takeOver(e.newValue); });
// A page that the browser kept and brought back was asleep meanwhile, and missed what others saved.
addEventListener('pageshow', e => { if (e.persisted) { try { takeOver(localStorage.getItem('gita')); } catch {} catchUp(); } });
// Light or dark chosen on another chandralanka.com page, while this one stayed open, holds here too.
{ const shared = () => /(?:^|; )mode=(dark|light)/.exec(document.cookie)?.[1]; let known = shared();
  const follow = () => { const c = shared(); if (document.hidden || c === known) return; known = c; const pick = c === 'light' ? 'day' : 'night'; if (!c || pick === me.look) return; me.look = pick; keep(); dress(); };
  addEventListener('pageshow', follow); document.addEventListener('visibilitychange', follow); }
let drawnOn = today(); // an app left open overnight shows the new day when someone comes back
const catchUp = () => { if (!document.hidden && behind && !sheet.open && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { behind = false; route(); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden && text) { if (drawnOn !== today()) { drawnOn = today(); behind = true; } if ($('main [data-do=read]')) watch(me.at); } catchUp(); });
addEventListener('offline', () => say(t('offline'), 6000));
window.speechSynthesis?.addEventListener?.('voiceschanged', () => { if (sheet.classList.contains('wide') && voice() && !sheet.querySelector('[data-set=rate]')) { const y = sheet.scrollTop, on = document.activeElement?.dataset; settings(); sheet.scrollTop = y; (on?.set || on?.do) && sheet.querySelector(on.set ? `[data-set=${on.set}]` : `[data-do=${on.do}]`)?.focus({ preventScroll: true }); } if (text && !$('[data-do=listen]') && !sheet.open && document.activeElement === document.body) route(); });

dress();
try {
  const got = await getJSON('data/text.json'); got.verses.forEach((v, i) => index.set(ref(v), i));
  const real = k => index.has(k);
  me.saved = me.saved.filter(real); me.seen = me.seen.filter(([k]) => real(k)); if (!real(me.at)) me.at = '1.1';
  for (const o of [me.learn, me.read]) for (const k in o) if (!real(k)) delete o[k];
  if (me.want) { Object.assign(me, me.want); delete me.want; if (!SCRIPTS[me.script]) me.script = 'devanagari'; if (!SCRIPTS[me.second]) me.second = ''; }
  const asked = { script: me.script, second: me.second }; let missing;
  try { await needScript(me.script); } catch { me.script = 'devanagari'; missing = 1; }
  try { await needScript(me.second); } catch { me.second = ''; missing = 1; }
  if (missing) me.want = asked; // offline, and that script is not kept here yet: it comes back next time
  text = got; keep(); route();
  if (missing) say(t('needNet'), 6000);
  if (isNew && !location.hash) tour();
  needScript('roman').then(() => { if (/^\d|^$/.test(here()) && !$('[data-do=listen]') && voice() && !sheet.open && document.activeElement === document.body) route(); }).catch(() => {});
} catch { main.innerHTML = '<p>The verses could not be loaded. Check your connection and try again.</p>'; }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
