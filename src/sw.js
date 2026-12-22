// Fresh from the network when there is one, from the last visit when there is not.
const NAME = 'jangra-BUILD';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(['./', 'hi/', ...'FILES'])).catch(() => { })); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('jangra-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// A page that was never opened goes to the home page, by its own address so that its pictures and styles still load.
const lost = async q => { if (q.mode !== 'navigate') return Response.error(); const hi = self.registration.scope + 'hi/', home = q.url.startsWith(hi) && await caches.match(hi) ? hi : self.registration.scope; return q.url !== home && await caches.match(home) ? Response.redirect(home) : Response.error(); };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Fonts and pictures do not change, so take the kept copy first, and the small one if that is all there is.
  const steady = /\.(woff2|webp|png|jpg)$/.test(u.pathname);
  // A page itself is always asked for afresh, so it never names old scripts or styles.
  const net = () => fetch(e.request, e.request.mode === 'navigate' ? { cache: 'no-cache' } : undefined).then(r => { if (r.ok) { const c = r.clone(); caches.open(NAME).then(k => k.put(e.request, c)).catch(() => { }); } return r; });
  e.respondWith(steady ? caches.match(e.request).then(r => r || net().catch(() => caches.match(u.href.replace('.webp', '-s.webp')).then(k => k || Response.error()))) : net().catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || lost(e.request))));
});
