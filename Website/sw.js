// Fresh from the network when there is one, from the last visit when there is not.
const NAME = 'jangra-7e0e7e5312';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(['./', 'assets/css/site.css', 'assets/css/fonts.css', 'assets/js/site.js', 'assets/js/data.js', 'assets/js/hi.js', 'assets/js/world.js', 'guide.html', 'service.html', 'find.html'])).catch(() => { })); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('jangra-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Fonts and pictures do not change, so take the kept copy first.
  const steady = /\.(woff2|webp|png|jpg)$/.test(u.pathname);
  const net = () => fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(NAME).then(k => k.put(e.request, c)).catch(() => { }); } return r; });
  e.respondWith(steady ? caches.match(e.request).then(r => r || net()) : net().catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./').then(h => h || Response.error()))));
});
