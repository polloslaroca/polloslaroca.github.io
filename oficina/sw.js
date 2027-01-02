/* Modo sin conexión de Oficina.
   Al subir una versión nueva, cambia VERSION para que los teléfonos la descarguen. */
const VERSION = '3.0.1';
const CACHE = 'oficina-' + VERSION;
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  '../feliz2027.js',
  './xlsx.mini.min.js',
  './pdf.min.js',
  './pdf.worker.min.js',
  './jspdf.min.js',
  './firebase-2.min.js',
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
    // Primero intenta bajar la versión más nueva (máx. 3 s); sin señal abre la copia guardada
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const r = await Promise.race([fetch(req.url, { cache: 'no-cache' }), new Promise((_, mal) => setTimeout(() => mal(new Error('lento')), 3000))]);
        if (r && r.ok) { cache.put('./index.html', r.clone()); return r; }
        throw new Error('sin respuesta');
      } catch (err) {
        const hit = await cache.match('./index.html');
        return hit || new Response('<h1>Sin conexión</h1><p>Abre la app una vez con internet.</p>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
    })());
    return;
  }

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return r;
    }))
  );
});
