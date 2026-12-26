/* Keeps a copy of the site on the phone or laptop, so it opens without internet after the first visit.
   With internet, the newest version is always used. Logins and saved progress never pass through this file.
   The next two lines are written by tools/stamp-online.pl. Do not edit them by hand. */
const VERSION = '4b5d44af';
const FILES = ['./', 'icon.svg?v=1', 'icon-32.png?v=1', 'icon-192.png?v=1', 'icon-180.png?v=1', 'manifest.webmanifest?v=1', 'css/app.css?v=77816c37', 'css/home.css?v=ea06e22a', 'css/compact.css?v=9ad11622', 'css/tests.css?v=b379bee8', 'css/bites.css?v=5b4dde08', 'css/login.css?v=0ff12bb3', 'js/ui.js?v=65ee6b8e', 'js/config.js?v=b0f5a25b', 'js/cloud.js?v=12cb197f', 'js/store.js?v=22d23300', 'js/globe.js?v=3d915d01', 'js/voice.js?v=b3a18c37', 'js/questions.js?v=ad9bed17', 'js/bites-data.js?v=2919488a', 'js/bites-css.js?v=77ef2a53', 'js/analyse.js?v=6e7a7376', 'js/learn.js?v=19afd922', 'js/bites.js?v=a512c1ff', 'js/tests.js?v=4e71bb74', 'js/interview.js?v=b9c9c7e7', 'js/home.js?v=61aca0ca', 'js/login.js?v=4a77a587', 'js/app.js?v=955285a7'];
const CACHE = 'viva-' + VERSION, FONTS = 'viva-fonts';

addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('viva-') && n !== CACHE && n !== FONTS).map(n => caches.delete(n)))).then(() => clients.claim())));

/* the page itself: from the internet, or the saved copy when there is none or it is very slow.
   no-cache asks GitHub each time if there is a newer page. Without it the browser shows its own copy for up to 10 minutes */
const page = async req => { const saved = await caches.match('./', {cacheName: CACHE}), net = fetch(req.url, {cache: 'no-cache', credentials: 'same-origin'}); if (!saved) return net; net.catch(() => {}); try { const r = await Promise.race([net, new Promise((_, no) => setTimeout(no, 5000))]); return r.ok ? r : saved } catch { return saved } };
/* files with a version mark never change, so the saved copy is right */
const file = async req => await caches.match(req, {cacheName: CACHE}) || fetch(req);
const font = async req => { const c = await caches.open(FONTS), saved = await c.match(req), net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r }); if (saved) { net.catch(() => {}); return saved } return net };

addEventListener('fetch', e => { const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') return e.respondWith(font(r));
  if (u.origin !== location.origin) return;
  const here = new URL('./', location).pathname; if (r.mode === 'navigate') { if (u.pathname === here || u.pathname === here + 'index.html') e.respondWith(page(r)); return }
  if (u.searchParams.has('v')) e.respondWith(file(r)) });
