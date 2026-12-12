/* Modo sin conexión de Oficina.
   Al subir una versión nueva, cambia VERSION para que los teléfonos la descarguen. */
const VERSION = '1.6.0';
const CACHE = 'oficina-' + VERSION;
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './xlsx.mini.min.js',
  './pdf.min.js',
  './pdf.worker.min.js',
  './jspdf.min.js',
  './firebase.min.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((k) => k.startsWith('oficina-') && k !== CACHE)
        .map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  /* PDFs compartidos desde WhatsApp u otra app ("Compartir" → Oficina) */
  if (req.method === 'POST' && url.searchParams.has('compartir')) {
    e.respondWith((async () => {
      const fd = await req.formData();
      const files = fd.getAll('pdfs').filter((f) => f && f.size);
      const c = await caches.open('compartidos');
      for (const k of await c.keys()) await c.delete(k);
      for (let i = 0; i < files.length; i++) await c.put('./compartido/' + i, new Response(files[i], { headers: { 'x-nombre': encodeURIComponent(files[i].name || 'archivo.pdf') } }));
      return Response.redirect('./?compartido=' + files.length, 303);
    })());
    return;
  }
  if (req.method !== 'GET') return;
  /* Letra de la app (Google Fonts): se guarda la primera vez para que se vea igual sin señal */
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('fuentes-v1').then((c) => c.match(req).then((hit) => hit || fetch(req).then((r) => {
      if (r.ok || r.type === 'opaque') c.put(req, r.clone());
      return r;
    }).catch(() => hit || Response.error()))));
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    // Abre al instante con la copia guardada; en segundo plano baja la versión nueva
    const net = fetch(req.url, { cache: 'no-cache' })
      .then((r) => {
        if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); }
        return r;
      })
      .catch(() => null);
    e.waitUntil(net);
    e.respondWith(
      caches.match('./index.html').then((hit) => hit || net.then((r) => r ||
        new Response('<h1>Sin conexión</h1><p>Abre la app una vez con internet.</p>',
          { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } })))
    );
    return;
  }

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return r;
    }))
  );
});
