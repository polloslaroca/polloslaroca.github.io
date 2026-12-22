/* Entrada de Pollos La Roca. Solo atiende la página de entrada; cada app (oficina, chofer, cargador) tiene su propio modo sin conexión. */
const VERSION = '1.1.0';
const CACHE = 'pollos-entrada-' + VERSION;
const BASE = new URL('./', self.location).pathname;
const ASSETS = ['./', './index.html', './manifest.webmanifest', './firebase.min.js', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/maskable-512.png'];
const PROPIOS = new Set(ASSETS.map((a) => new URL(a, self.location).pathname));
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pollos-entrada-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET' || !PROPIOS.has(u.pathname)) return; // lo demás no es nuestro
  if (e.request.mode === 'navigate' || u.pathname === BASE || u.pathname === BASE + 'index.html') {
    e.respondWith(Promise.race([fetch(e.request).then((r) => { const c = r.clone(); caches.open(CACHE).then((k) => k.put('./index.html', c)); return r; }), new Promise((_, mal) => setTimeout(mal, 3000))]).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
