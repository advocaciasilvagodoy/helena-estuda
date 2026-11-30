/* Helena Estuda: deixa o app funcionar sem internet depois da primeira abertura. */
const CACHE = 'helena-estuda-v7';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // vídeo e fontes: rede primeiro, guarda cópia quando der
  if (url.pathname.endsWith('.mp4') || url.hostname.includes('fonts.g')) {
    e.respondWith(fetch(req).then(r => { if (r.ok && url.origin === location.origin) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; }).catch(() => caches.match(req)));
    return;
  }
  // app: cache primeiro, atualiza em segundo plano
  e.respondWith(caches.match(req).then(cached => {
    const fresh = fetch(req).then(r => { if (r.ok && url.origin === location.origin) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; }).catch(() => cached);
    return cached || fresh;
  }));
});
