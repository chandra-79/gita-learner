import { LANGS, SCRIPTS } from './strings.js';

const $ = s => document.querySelector(s), main = $('#main'), sheet = $('#sheet');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const DAY = 864e5, GAPS = [1, 3, 7, 14, 30, 60, 120];
const today = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / DAY); };

// Everything a reader keeps lives in this one record, on their device only.
const load = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch { return or; } };
let me = load('gita', null) ?? firstTime();
function firstTime() {
  const lang = (navigator.languages ?? ['en']).map(l => l.slice(0, 2)).find(l => LANGS[l]) ?? 'en';
  const was = k => k.replace('_', '.'), notes = Object.entries(load('gita_notes', {})).map(([k, v]) => [was(k), v]); // from the earlier version
  return { lang, script: lang === 'en' ? 'devanagari' : LANGS[lang][1], second: lang === 'en' ? 'roman' : '', look: 'auto', size: 1, at: '1.1', saved: load('gita_bookmarks', []).map(was), notes: Object.fromEntries(notes), learn: {} };
}
// Reading progress and days in a row, also brought over from the earlier version. "row" is { n: days, last: day number }.
me.read ??= Object.fromEntries(Object.keys(load('gita_progress', {})).map(k => [k.replace('_', '.'), 1]));
me.row ??= (o => { const d = new Date(o?.lastDate ?? NaN); return d > 0 && o.count > 0 ? { n: o.count, last: Math.floor((d - d.getTimezoneOffset() * 6e4) / DAY) } : { n: 0, last: 0 }; })(load('gita_streak', null));
const keep = () => { try { localStorage.setItem('gita', JSON.stringify(me)); } catch {} };
const t = k => LANGS[me.lang][2][k] ?? LANGS.en[2][k];

let text, index = new Map(), scripts = {};
const getJSON = async p => { const r = await fetch(p); if (!r.ok) throw new Error(p); return r.json(); };
async function needScript(s) { if (s && s !== 'devanagari' && !scripts[s]) scripts[s] = await getJSON(`data/script-${s}.json`); }
const lines = (i, s) => s === 'devanagari' ? text.verses[i].sa : scripts[s].verses[i];
const name = (c, s = me.script) => s === 'devanagari' ? text.names[c - 1][0] : scripts[s].names[c - 1];
const ref = v => `${v.c}.${v.n}`, tag = s => SCRIPTS[s][1];
const show = ls => ls.map(l => l[0] === '@' ? `<p class="who">${esc(l.slice(1))}</p>` : `<p>${esc(l.replace(/ (?=[।॥|]+$)/, '\u00a0'))}</p>`).join('');
let quiet; const say = m => { $('#say').textContent = m; clearTimeout(quiet); quiet = setTimeout(() => $('#say').textContent = '', 2600); };
const dueNow = () => Object.entries(me.learn).filter(([, l]) => l.due <= today()).sort((a, b) => a[1].due - b[1].due).map(([k]) => k);

function dress() {
  const root = document.documentElement;
  root.lang = me.lang; root.dir = me.lang === 'ur' ? 'rtl' : 'ltr'; root.style.setProperty('--size', me.size);
  if (me.look === 'auto') delete root.dataset.look; else root.dataset.look = me.look;
}
function nav(here) {
  const due = dueNow().length;
  $('#nav').innerHTML = [['today', 'today'], ['read', me.at], ['recite', 'recite'], ['review', 'review'], ['search', 'search']].map(([k, h]) => `<a href="#${h}"${here === k ? ' aria-current="page"' : ''}>${t(k)}${k === 'review' && due ? `<small>${due}</small>` : ''}</a>`).join('');
}
const top = (left, right = '') => `<div class="top">${left}<span>${right}<button data-do="settings" aria-label="${t('settings')}">Aa</button></span></div>`;
const say2 = (k, n) => t(k).replace('{n}', n);
function active() { const d = today(), w = me.row; if (w.last !== d) me.row = { n: w.last === d - 1 ? w.n + 1 : 1, last: d }; }
const rowNow = () => me.row.last >= today() - 1 ? me.row.n : 0;
let reading; // a verse counts as read after five seconds on the screen, or when you go on from it
function markRead(id) { active(); me.read[id] = 1; keep(); }
const range = (a, b) => text.verses.filter(v => v.c >= a && v.c <= b).map(ref);
const PLANS = {
  beginner: () => '1.1 2.11 2.13 2.14 2.17 2.19 2.20 2.22 2.47 2.56 3.16 3.19 3.27 3.35 4.7 4.8 4.14 4.24 5.29 6.5 6.6 6.19 7.7 9.22 9.27 11.33 12.2 15.15 18.61 18.66'.split(' '),
  essentials: () => '1.1 2.11 2.13 2.14 2.17 2.19 2.20 2.22 2.23 2.47 2.53 2.56 2.62 2.63 3.16 3.19 3.21 3.27 3.35 4.1 4.7 4.8 4.14 4.24 4.39 5.10 5.29 6.5 6.6 6.19 7.7 8.5 8.7 9.22 9.27 9.34 10.8 10.20 11.33 12.2 12.6 12.7 13.2 13.33 15.1 15.15 17.3 18.61 18.65 18.66'.split(' '),
  karma: () => range(3, 5), journey: () => range(1, 18),
};
const where = v => `${t('chapter')} ${v.c} · ${t('verse')} ${v.n}`;

function readView(i) {
  const v = text.verses[i], id = ref(v), prev = text.verses[i - 1], next = text.verses[i + 1];
  me.at = id; keep(); clearTimeout(reading); reading = setTimeout(() => { if (here() === id && !document.hidden) markRead(id); }, 5000);
  const plan = PLANS[me.plan]?.() ?? [], at = plan.indexOf(id), after = at < 0 ? null : plan[at + 1];
  main.innerHTML = `${top(`<a href="#chapters">${where(v)}</a>`)}
  <article aria-label="${where(v)}">
  <div class="sa" lang="${tag(me.script)}" dir="ltr">${show(lines(i, me.script))}</div>
  ${me.second && me.second !== me.script ? `<div class="also" lang="${tag(me.second)}" dir="ltr">${show(lines(i, me.second))}</div>` : ''}
  <div class="en" lang="en" dir="ltr">${show(v.en)}</div>
  <p class="by">Annie Besant, 1922${me.lang === 'en' ? '' : ' · ' + t('meaning')}</p></article>
  ${me.learn[id] ? `<p class="soft small">${t('learning')}</p>` : `<a class="main-act" href="#recite/${id}">${t('learn')}</a>`}
  <div class="acts"><button data-do="save" aria-pressed="${me.saved.includes(id)}">${t(me.saved.includes(id) ? 'saved' : 'save')}</button>
  <button data-do="note" aria-expanded="${!!me.notes[id]}">${t('note')}</button><button data-do="share">${t('share')}</button><button data-do="image">${t('image')}</button>${voice() ? `<button data-do="listen">${t('listen')}</button>` : ''}</div>
  <textarea class="note" aria-label="${t('note')}"${me.notes[id] ? '' : ' hidden'}>${esc(me.notes[id] ?? '')}</textarea>
  ${after ? `<p><a rel="plan" class="more" href="#${after}">${t('planNext')}: ${after}</a></p>` : ''}
  <div class="turn">${prev ? `<a rel="prev" href="#${ref(prev)}">${ref(prev)}</a>` : '<span></span>'}${next ? `<a rel="next" href="#${ref(next)}">${ref(next)}</a>` : ''}</div>`;
}
function chaptersView() {
  const [c0] = me.at.split('.').map(Number);
  main.innerHTML = `${top(`<a href="#${me.at}">${t('back')}</a>`)}<h1>${t('chapters')}</h1><ul class="list">${text.names.map(([, en], k) => {
    const c = k + 1, vs = text.verses.filter(v => v.c === c);
    return `<li><details${c === c0 ? ' open' : ''}><summary class="row"><b>${c}</b><span><i lang="${tag(me.script)}">${esc(name(c))}</i><small lang="en">${en}</small></span></summary><div class="nums">${vs.map(v => `<a href="#${ref(v)}"${me.read[ref(v)] ? ' class="in"' : ''}>${v.n}</a>`).join('')}</div></details></li>`;
  }).join('')}</ul>`;
}
const rowOf = (id, href = id) => { const i = index.get(id); return `<li><a class="row" href="#${href}"><b>${id}</b><span><i lang="${tag(me.script)}" dir="ltr">${esc(lines(i, me.script).find(l => l[0] !== '@'))}</i></span></a></li>`; };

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
    main.innerHTML = `${top('<span></span>')}<h1>${t('recite')}</h1><p class="soft">${t('first')}</p>${start ? `<a class="main-act" href="#recite/${ref(start)}">${t('start')} ${ref(start)}</a>` : ''}<ul class="list">${mine.map(k => rowOf(k, 'recite/' + k)).join('')}</ul>`;
    return;
  }
  const v = text.verses[i];
  main.innerHTML = `${top(`<a href="#${id}">${where(v)}</a>`)}<div class="steps" aria-hidden="true">${[0, 1, 2, 3].map(s => `<i${s <= step ? ' class="on"' : ''}></i>`).join('')}</div>
  <div class="sa" lang="${tag(me.script)}" dir="ltr">${covered(i)}</div>${step ? `<p class="soft small">${t('hidden')}</p>` : `<div class="en" lang="en" dir="ltr">${show(v.en)}</div>`}
  ${step < 3 ? `<button class="main-act" data-do="hide">${t('hideMore')}</button>` : grades()}
  <div class="acts">${step ? `<button data-do="all">${t('showAll')}</button>` : ''}${voice() ? `<button data-do="listen">${t('listen')}</button>` : ''}</div>`;
}
const grades = () => `<div class="grade"><button data-grade="0">${t('again')}</button><button data-grade="1">${t('hard')}</button><button data-grade="2">${t('good')}</button></div>`;
function grade(id, g) {
  active();
  const l = me.learn[id], box = !l ? 0 : g === 0 ? 0 : g === 1 ? l.box : Math.min(l.box + 1, GAPS.length - 1);
  if (!l && g === 0) { step = 1; shown.clear(); return reciteView(id); }
  me.learn[id] = { box, due: today() + (l && g === 0 ? 0 : GAPS[box]) };
  if (l && g === 0) again.push(id);
  keep(); step = 0; shown.clear();
  if (!l) { say(t('done')); const next = text.verses[index.get(id) + 1]; location.hash = next ? 'recite/' + ref(next) : 'recite'; } else route();
}
let again = [];
function reviewView() {
  const due = dueNow(), id = due.find(k => !again.includes(k)) ?? due[0], mine = Object.entries(me.learn).sort((a, b) => a[1].due - b[1].due);
  if (!due.some(k => !again.includes(k))) again = [];
  if (!id) {
    main.innerHTML = `${top('<span></span>')}<h1>${t('review')}</h1><p class="soft">${t(mine.length ? 'noneDue' : 'first')}</p>${mine.length ? '' : `<a class="main-act" href="#recite/12.1">${t('start')} 12.1</a>`}<ul class="list">${mine.map(([k]) => rowOf(k)).join('')}</ul>`;
    return;
  }
  step = 3; const i = index.get(id); main.dataset.id = id;
  main.innerHTML = `${top(`<a href="#${id}">${where(text.verses[i])}</a>`, `<span class="small">${t('due')}: ${due.length}</span>&emsp;`)}<h1 class="soft small">${t('key')}</h1>
  <div class="sa" lang="${tag(me.script)}" dir="ltr">${covered(i)}</div>${shown.size ? `<div class="en" lang="en" dir="ltr">${show(text.verses[i].en)}</div>` : ''}
  <div class="acts"><button data-do="all">${t('showAll')}</button></div>${grades()}`;
}

function todayView() {
  const n = Object.keys(me.read).length, day = PLANS.essentials()[today() % 50], due = dueNow().length;
  main.innerHTML = `${top('<span></span>')}<h1>${t('dayVerse')}</h1><ul class="list">${rowOf(day)}</ul>
  <h2>${say2('read701', n)}</h2><div class="bar" aria-hidden="true"><i style="--n:${n / 7.01}%"></i></div>${rowNow() > 1 ? `<p class="soft small">${say2('streak', rowNow())}</p>` : ''}
  ${due ? `<p><a class="more" href="#review">${t('due')}: ${due}</a></p>` : ''}
  <h2>${t('plans')}</h2><ul class="list">${Object.entries(PLANS).map(([k, f]) => { const p = f(); return `<li><a class="row" href="#plan/${k}"><span>${t(k)}</span><small dir="ltr">${p.filter(x => me.read[x]).length} / ${p.length}</small></a></li>`; }).join('')}</ul>
  <h2>${t('quiz')}</h2><p class="soft">${t('which')}</p><div class="acts lift">${[['en', 'English'], ...new Map([[me.script, SCRIPTS[me.script][0]], ['roman', SCRIPTS.roman[0]]])].map(([k, l]) => `<button data-quiz="${k}">${l}</button>`).join('')}</div>`;
}
function planView(k) {
  if (!PLANS[k]) return todayView();
  const p = PLANS[k](), left = p.find(x => !me.read[x]), done = p.filter(x => me.read[x]).length;
  me.plan = k; keep();
  main.innerHTML = `${top(`<a href="#today">${t('back')}</a>`)}<h1>${t(k)}</h1><p class="soft"><bdi dir="ltr">${done} / ${p.length}</bdi></p><div class="bar" aria-hidden="true"><i style="--n:${done / p.length * 100}%"></i></div>
  ${left ? `<a class="main-act" href="#${left}">${t(done ? 'go' : 'start')}: ${left}</a>` : `<p>${t('planDone')}</p>`}
  <div class="nums wide">${p.map(x => `<a href="#${x}"${me.read[x] ? ' class="in"' : ''}>${x}</a>`).join('')}</div>`;
}

// The quiz shows ten verses and asks for the chapter of each.
let quiz;
const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
async function startQuiz(kind) {
  await needScript('roman');
  quiz = { kind, at: 0, right: 0, ask: mix(text.verses.map((v, i) => i)).slice(0, 10).map(i => ({ i, from: mix([text.verses[i].c, ...mix([...Array(18).keys()].map(c => c + 1).filter(c => c !== text.verses[i].c)).slice(0, 3)]) })) };
  if (here() === 'quiz') quizView(); else location.hash = 'quiz';
}
function quizView() {
  if (!quiz) return todayView();
  const q = quiz.ask[quiz.at];
  if (!q) { main.innerHTML = `${top(`<a href="#today">${t('back')}</a>`)}<h1>${t('quiz')}</h1><p>${say2('score', quiz.right)}</p><button class="main-act" data-quiz="${quiz.kind}">${t('start')}</button>`; return; }
  const c = text.verses[q.i].c, en = quiz.kind === 'en', body = (en ? text.verses[q.i].en : lines(q.i, quiz.kind)), told = q.said !== undefined;
  main.innerHTML = `${top(`<a href="#today">${t('back')}</a>`, `<span class="small">${quiz.at + 1} / 10</span>&emsp;`)}<h1>${t('which')}</h1>
  <div class="${en ? 'en' : 'sa'}" lang="${en ? 'en' : tag(quiz.kind)}" dir="ltr">${show(body)}</div>
  <div class="choose">${q.from.map(x => `<button data-pick="${x}"${told ? ' disabled' : ''}${told && x === c ? ' class="yes"' : told && x === q.said ? ' class="no"' : ''}><b>${x}</b> <span lang="${tag(me.script)}">${esc(name(x))}</span></button>`).join('')}</div>
  ${told ? `<p role="status">${q.said === c ? t('right') : `${t('wrong')} ${c}`} <a href="#${ref(text.verses[q.i])}">${ref(text.verses[q.i])}</a></p><button class="main-act" data-do="nextQ">${t('next')}</button>` : ''}`;
}

// Draws the verse as a picture to share, in the look that is showing.
async function picture() {
  const i = index.get(me.at), v = text.verses[i], css = getComputedStyle(document.documentElement), ink = k => css.getPropertyValue(k).trim();
  const W = 1080, H = 1350, M = 96, sa = lines(i, me.script), all = [...sa, ...v.en].join(' ');
  await Promise.all([document.fonts.load('48px Verse', all), document.fonts.load('30px UI', 'Gita')]);
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d');
  const fold = ls => ls.flatMap(l => { const who = l[0] === '@', out = []; let now = ''; for (const w of l.replace('@', '').replace(/ (?=[।॥|]+$)/, '\u00a0').split(' ')) { const tryIt = now ? now + ' ' + w : w; if (now && g.measureText(tryIt).width > W - 2 * M) { out.push([now, who]); now = w; } else now = tryIt; } return [...out, [now, who]]; });
  let k = 1, a, b, high;
  do { g.font = `${50 * k}px Verse`; a = fold(sa); g.font = `${36 * k}px Verse`; b = fold(v.en); high = a.length * 84 * k + 70 + b.length * 54 * k; k -= .04; } while ((high > H - 330 || [...a].some(([l]) => { g.font = `${50 * (k + .04)}px Verse`; return g.measureText(l).width > W - 2 * M; })) && k > .3);
  k += .04; g.fillStyle = ink('--bg'); g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
  let y = Math.max(M + 40, (H - 130 - high) / 2) + 40 * k;
  g.font = `${50 * k}px Verse`; for (const [l, who] of a) { g.fillStyle = ink(who ? '--soft' : '--ink'); g.fillText(l, M, y); y += 84 * k; }
  y += 6; g.fillStyle = ink('--mark'); g.fillRect(M, y - 30 * k, 72, 4); y += 50;
  g.font = `${36 * k}px Verse`; for (const [l, who] of b) { g.fillStyle = ink(who ? '--soft' : '--ink'); g.fillText(l, M, y); y += 54 * k; }
  g.font = '28px UI'; g.fillStyle = ink('--soft'); g.fillText(`Bhagavad Gita ${me.at} · Annie Besant, 1922`, M, H - 80);
  g.textAlign = 'right'; g.fillText('gita-learner.chandralanka.com', W - M, H - 80);
  return new Promise(done => c.toBlob(done, 'image/png'));
}
const saveAs = (blob, file) => { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3); };

// Searching ignores accents, and "sh" counts as "s", so "Kurukshetra", "kuruksetra" and "kurukṣetra" find the same verses.
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/sh/g, 's').replace(/ch/g, 'c');
let hay, asked = '';
function searchView() {
  main.innerHTML = `${top('<span></span>')}<h1>${t('search')}</h1><input type="search" aria-label="${t('search')}" placeholder="${t('find')}" value="${esc(asked)}" autocomplete="off"><div id="found"></div>`;
  find(asked);
}
async function find(q) {
  asked = q; q = q.trim();
  const box = $('#found'), m = /^(\d+)[.:\s](\d+)$/.exec(q);
  if (!q) { box.innerHTML = me.saved.length ? `<h2>${t('saved')}</h2><ul class="list">${me.saved.filter(k => index.has(k)).map(k => rowOf(k)).join('')}</ul>` : ''; return; }
  if (m) { const id = `${+m[1]}.${+m[2]}`; box.innerHTML = index.has(id) ? `<ul class="list">${rowOf(id)}</ul>` : `<p class="soft">${t('nothing')}</p>`; return; }
  await needScript('roman');
  hay ??= text.verses.map((v, i) => plain([...v.sa, ...lines(i, 'roman'), ...v.en].join(' ')));
  let p = plain(q);
  const look = () => text.verses.map((v, i) => i).filter(i => hay[i].includes(p) || (me.script !== 'devanagari' && lines(i, me.script).join(' ').includes(q)));
  let hits = look();
  if (!hits.length && /^[a-z]{5,}$/.test(p)) { p = p.replace(/[aeiou]+$/, ''); hits = look(); } // Kurukshetra is kurukṣetre in the verse
  if (asked.trim() !== q || !$('#found')) return;
  box.innerHTML = hits.length ? `<p class="soft small">${hits.length}</p><ul class="list">${hits.slice(0, 60).map(i => {
    const v = text.verses[i], en = v.en.filter(l => l[0] !== '@').join(' '), at = plain(en).indexOf(p), from = Math.max(0, at - 50);
    return `<li><a class="row" href="#${ref(v)}"><b>${ref(v)}</b><span><i lang="${tag(me.script)}" dir="ltr">${esc(lines(i, me.script).find(l => l[0] !== '@'))}</i><small lang="en" dir="ltr">${from ? '…' : ''}${esc(en.slice(from, from + 130))}…</small></span></a></li>`;
  }).join('')}</ul>` : `<p class="soft">${t('nothing')}</p>`;
}
function aboutView() {
  main.innerHTML = `${top(`<a href="#${me.at}">${t('back')}</a>`)}<div lang="en" dir="ltr"><h1>${t('about')}</h1>
  <p>The Sanskrit and English come from Annie Besant’s <i>Bhagavad-Gita</i>, 4th edition (1922), which is in the public domain in the United States. The transcription is by the volunteers of <a href="https://en.wikisource.org/wiki/Bhagavad-Gita_(Besant_4th)">Wikisource</a>.</p>
  <p>We compared every verse with two other copies of the Sanskrit. Where both agreed against this edition we looked at the difference, and mostly followed them. Those verses are listed in the project’s notes.</p>
  <p>This is the 701-verse numbering, in which chapter 13 opens with Arjuna’s question. Many editions leave that verse out, so their numbers in chapter 13 are one lower.</p>
  <p>The other scripts are the same Sanskrit written in different letters by a program. They are not translations, and native readers have not checked them yet.</p>
  <p>There is no recording of a reciter yet. “Listen” uses your device’s own voice, so do not learn pronunciation from it.</p>
  <p>Your notes, saved verses and review list stay on this device.</p></div>`;
}

const deva = () => speechSynthesis.getVoices().find(v => /^(sa|hi|mr)\b/i.test(v.lang));
const voice = () => 'speechSynthesis' in window && deva();
function listen(id) {
  if (speechSynthesis.speaking) return speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.verses[index.get(id)].sa.join(' , ').replace(/[@।॥]/g, ' ').replace(/ऽ/g, '')), v = deva();
  u.voice = v; u.lang = v.lang; u.rate = .7; speechSynthesis.speak(u); say(t('device'));
}

function settings() {
  const pick = (k, label, opts) => `<label>${label}<select data-set="${k}">${opts.map(([v, n]) => `<option value="${v}"${String(me[k]) === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
  const all = Object.entries(SCRIPTS).map(([k, [n]]) => [k, n]);
  sheet.innerHTML = `<div class="top"><span>${t('settings')}</span><button data-do="close">${t('close')}</button></div>
  ${pick('lang', t('language'), Object.entries(LANGS).map(([k, [n]]) => [k, n]))}${me.lang === 'en' ? '' : `<p class="soft small">${t('draft')}</p>`}
  ${pick('script', t('script'), all)}${pick('second', t('second'), [['', t('none')], ...all])}
  ${pick('look', t('look'), [['auto', t('auto')], ['day', t('day')], ['night', t('night')]])}
  <label>${t('size')}<input type="range" min="0.8" max="1.6" step="0.1" value="${me.size}" data-set="size"></label>
  <button class="line" data-do="backup">${t('backup')}</button><button class="line" data-do="restore">${t('restore')}</button><button class="line" data-do="about">${t('about')}</button><input type="file" accept="application/json,.json" hidden>`;
  if (!sheet.open) sheet.showModal();
}
async function set(k, v) {
  const next = { ...me, [k]: k === 'size' ? +v : v };
  if (k === 'lang' && v !== 'en') { next.script = LANGS[v][1]; if (next.second === next.script) next.second = ''; }
  try { await needScript(next.script); await needScript(next.second); } catch { next.script = me.script; next.second = me.second; } // offline and not kept yet
  for (const x of ['lang', 'script', 'second', 'look', 'size']) me[x] = next[x];
  keep(); dress(); route(); if (k !== 'size') settings();
}
function bringBack(d) { // a copy from this version, or an Export file from the earlier one
  const good = k => index.has(k), was = k => String(k).replace('_', '.');
  me.saved = [...new Set([...me.saved, ...(d.saved ?? d.bookmarks ?? []).map(was).filter(good)])];
  for (const [k, n] of Object.entries(d.notes ?? {})) if (good(was(k)) && typeof n === 'string' && !me.notes[was(k)]) me.notes[was(k)] = n;
  for (const [k, l] of Object.entries(d.learn ?? {})) if (good(k) && GAPS[l?.box] && Number.isFinite(l.due) && !me.learn[k]) me.learn[k] = { box: l.box, due: l.due };
  for (const k of Object.keys(d.read ?? d.progress ?? {})) if (good(was(k))) me.read[was(k)] = 1;
  if (d.row?.last > me.row.last && Number.isInteger(d.row.n)) me.row = { n: d.row.n, last: d.row.last };
  keep();
}

const here = () => decodeURIComponent(location.hash.slice(1));
let last;
function route() {
  if (!text) return;
  const h = here(), [a, b] = h.split('/'), changed = last !== h;
  if (changed) { step = 0; shown.clear(); window.speechSynthesis?.cancel(); }
  last = h; let tab = 'read', title = 'Gita Learner';
  if (a === 'today' || a === 'plan' || a === 'quiz') { tab = 'today'; a === 'plan' ? planView(b) : a === 'quiz' ? quizView() : todayView(); }
  else if (a === 'recite') { tab = 'recite'; reciteView(b); } else if (a === 'review') { tab = 'review'; reviewView(); }
  else if (a === 'search') { tab = 'search'; searchView(); } else if (a === 'chapters') chaptersView(); else if (a === 'about') aboutView();
  else { const i = index.get(a) ?? index.get(me.at) ?? 0; readView(i); title = `Gita ${ref(text.verses[i])}`; }
  document.title = title; nav(tab);
  if (changed) { scrollTo(0, 0); if (document.activeElement !== document.body) main.focus({ preventScroll: true }); if (a === 'search') $('input[type=search]').focus(); }
}
const current = () => here().startsWith('recite/') ? here().slice(7) : here() === 'review' ? main.dataset.id : me.at;

const DO = {
  settings, close: () => sheet.close(), about: () => { sheet.close(); location.hash = 'about'; },
  save: () => { const k = me.at; me.saved = me.saved.includes(k) ? me.saved.filter(x => x !== k) : [...me.saved, k]; keep(); route(); $('[data-do=save]').focus(); },
  note: b => { const n = $('.note'); n.hidden = !n.hidden; b.setAttribute('aria-expanded', !n.hidden); if (!n.hidden) n.focus(); },
  share: async () => {
    const i = index.get(me.at), url = `${location.origin}${location.pathname}#${me.at}`, body = `${lines(i, me.script).map(l => l.replace('@', '')).join('\n')}\n\n${text.verses[i].en.map(l => l.replace('@', '')).join('\n')}\n(Gita ${me.at}, tr. Annie Besant)`;
    try { if (navigator.share) await navigator.share({ text: body, url }); else { await navigator.clipboard.writeText(`${body}\n${url}`); say(t('copied')); } } catch {}
  },
  listen: () => listen(current()),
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
document.addEventListener('click', e => {
  if (e.target === sheet) return sheet.close();
  if (e.target.closest('[rel=next], [rel=plan]')) markRead(me.at);
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.do) DO[b.dataset.do](b);
  else if (b.dataset.word) { shown.add(+b.dataset.word); here() === 'review' ? reviewView() : reciteView(current()); ($('.w.off') ?? $('[data-do=hide], [data-grade]'))?.focus(); }
  else if (b.dataset.quiz) startQuiz(b.dataset.quiz);
  else if (b.dataset.pick) { const q = quiz.ask[quiz.at]; q.said = +b.dataset.pick; if (q.said === text.verses[q.i].c) quiz.right++; active(); keep(); quizView(); $('[data-do=nextQ]').focus(); }
  else if (b.dataset.grade) grade(current(), +b.dataset.grade);
});
document.addEventListener('change', async e => {
  if (e.target.type === 'file') { try { bringBack(JSON.parse(await e.target.files[0].text())); sheet.close(); route(); say(t('restored')); } catch { say(t('nothing')); } }
  else if (e.target.dataset.set) set(e.target.dataset.set, e.target.value);
});
document.addEventListener('input', e => {
  if (e.target.type === 'search') find(e.target.value);
  else if (e.target.classList.contains('note')) { const v = e.target.value.trim(); if (v) me.notes[me.at] = e.target.value; else delete me.notes[me.at]; keep(); }
});
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || sheet.open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.key === '/') { e.preventDefault(); location.hash = 'search'; }
  else if (e.key === 'ArrowRight') $('[rel=next]')?.click(); else if (e.key === 'ArrowLeft') $('[rel=prev]')?.click();
});
let x0, y0;
main.addEventListener('touchstart', e => { [x0, y0] = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
main.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 70 && Math.abs(dy) < 40 && !getSelection().toString()) $(dx < 0 ? '[rel=next]' : '[rel=prev]')?.click(); }, { passive: true });
addEventListener('hashchange', route);
window.speechSynthesis?.addEventListener?.('voiceschanged', () => { if (text && !$('[data-do=listen]') && !sheet.open && document.activeElement === document.body) route(); });

dress();
try {
  const got = await getJSON('data/text.json'); got.verses.forEach((v, i) => index.set(ref(v), i));
  if (!SCRIPTS[me.script]) me.script = 'devanagari';
  try { await needScript(me.script); await needScript(me.second); } catch { me.script = 'devanagari'; me.second = ''; }
  text = got; keep(); route();
} catch { main.innerHTML = '<p>The verses could not be loaded. Check your connection and try again.</p>'; }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
