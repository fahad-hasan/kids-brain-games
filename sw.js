// Kids Brain Games service worker: caches every game so the whole collection plays offline.
// When you add a game or change any file: add new files to FILES and bump VERSION.
// Games always open from the saved copy, so a change shows up the second time a game is opened online.
const VERSION = 'v17';
const CACHE = 'kids-brain-games-' + VERSION;
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './shared/profiles.js',
  './fonts/baloo2-600.woff2',
  './fonts/baloo2-800.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './thumbs/rocket-star-catcher.jpg',
  './rocket-star-catcher/',
  './rocket-star-catcher/index.html',
  './rocket-star-catcher/icon.png',
  './thumbs/block-quest.jpg',
  './block-quest/',
  './block-quest/index.html',
  './block-quest/icon.png',
  './thumbs/brickville.jpg',
  './brickville/',
  './brickville/index.html',
  './brickville/icon.png',
  './thumbs/flip-find.jpg',
  './flip-find/',
  './flip-find/index.html',
  './flip-find/icon.png',
  './thumbs/clue-club.jpg',
  './clue-club/',
  './clue-club/index.html',
  './clue-club/icon.png',
  './thumbs/puzzle-pond.jpg',
  './puzzle-pond/',
  './puzzle-pond/index.html',
  './puzzle-pond/icon.png',
  './fonts/andika-400.woff2',
  './fonts/andika-700.woff2',
  './thumbs/brainy-islands.jpg',
  './brainy-islands/',
  './brainy-islands/index.html',
  './brainy-islands/questions.js',
  './brainy-islands/icon.png'
];

// Fetch from the network, skipping the browser's short-term cache, and give up after `ms`.
const fetchFresh = (req, ms) => Promise.race([
  fetch(req, { cache: 'no-cache' }),
  new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))
]);

self.addEventListener('install', e => {
  // 'reload' makes sure a new version saves new files, not copies from the browser's short-term cache.
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('kids-brain-games-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Find the saved copy of a page, however its address is written (with or without a
// trailing slash, index.html or ?source=...).
async function savedPage(cache, url) {
  const path = url.origin + url.pathname;
  const tries = [path, path.endsWith('/') ? path + 'index.html' : null, path.replace(/index\.html$/, '')].filter(Boolean);
  for (const t of tries) { const hit = await cache.match(t, { ignoreSearch: true }); if (hit) return hit; }
  return null;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  // Pages: open the saved copy straight away, so Wi-Fi with no internet (or a weak signal)
  // can never leave a game stuck on a blank screen. A fresh copy is fetched quietly in the
  // background and is used the next time the game opens.
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      // A game folder opened without its final '/' (…/brainy-islands): send it to the proper
      // address, so the page's own files (like questions.js) are found.
      if (!url.pathname.endsWith('/') && !/\.\w+$/.test(url.pathname) && await cache.match(url.origin + url.pathname + '/'))
        return Response.redirect(url.origin + url.pathname + '/' + url.search, 302);
      const saved = await savedPage(cache, url);
      const update = fetchFresh(req, 10000).then(res => {
        if (res.ok && !res.redirected) cache.put(url.origin + url.pathname, res.clone());
        return res;
      });
      if (saved) { e.waitUntil(update.catch(() => {})); return saved; }
      try { return await update; }
      catch (err) {
        return (await cache.match('./', { ignoreSearch: true })) ||
          new Response('<!doctype html><meta name="viewport" content="width=device-width"><body style="font:20px sans-serif;padding:24px">You\'re offline. Open the games once with internet so they can be saved on this device.</body>', { headers: { 'Content-Type': 'text/html' } });
      }
    })());
    return;
  }

  // Everything else: saved copy first, then the network (and keep a copy).
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
