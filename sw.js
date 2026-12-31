// Keeps the whole app for offline use. Change VERSION with every release.
const VERSION = 'gita-3.2.22';
const SHELL = ['./', 'fonts.css', 'style.css', 'look.js', 'app.js', 'about.js', 'art.js', 'explore.js', 'strings.js', 'manifest.json', 'data/text.json', 'data/deep.json', 'data/script-roman.json', 'fonts/tiro-devanagari-sanskrit.woff2', 'fonts/source-serif-4.woff2', 'fonts/source-serif-4-ext.woff2', 'fonts/source-sans-3.woff2', 'fonts/rozha-one-devanagari-400-normal.woff2', 'fonts/rozha-one-latin-400-normal.woff2', 'icons/sun.svg', 'icons/sun-night.svg', 'icons/icon-32.png', 'icons/icon-192.png'];
addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSION);
  await c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
  // The scripts, fonts and chapters this reader has used come along to the new version, so they still open offline.
  const used = new Set();
  for (const k of await caches.keys()) if (k !== VERSION) for (const r of await (await caches.open(k)).keys()) used.add(r.url);
  await Promise.allSettled([...used].map(async u => { if (!await c.match(u)) await c.add(new Request(u, { cache: 'reload' })); }));
  await skipWaiting();
})()));
addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
  await clients.claim();
})()));
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION), page = r.mode === 'navigate';
    if (page) { // the newest page when there is one, the kept page when the network is missing, slow or answering with an error
      const kept = await c.match('./'), net = fetch(r); if (!kept) return net;
      net.catch(() => {}); const f = await Promise.race([net, new Promise(go => setTimeout(go, 4000))]).catch(() => {}); return f?.ok ? f : kept;
    }
    const hit = await c.match(r, { ignoreSearch: true }); if (hit) return hit;
    const f = await fetch(r); if (f.ok && f.status === 200) c.put(r, f.clone()); return f; // other scripts and fonts are kept once used
  })());
});
