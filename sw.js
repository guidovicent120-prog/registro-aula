/* Service worker del Registro de aula: guarda el aplicativo en el equipo para usarlo sin internet. */
const VERSION = '2026.12.27-1826-1a9aaccc';
const CACHE = 'registro-aula-' + VERSION;
const ARCHIVOS = ["./", "index.html", "manifest.webmanifest", "fuentes/schibsted-grotesk-latin-400-normal.woff2", "fuentes/schibsted-grotesk-latin-600-normal.woff2", "fuentes/schibsted-grotesk-latin-700-normal.woff2", "fuentes/schibsted-grotesk-latin-800-normal.woff2", "icons/apple-touch-icon.png", "icons/favicon.png", "icons/icono-192.png", "icons/icono-512.png", "icons/icono-maskable-192.png", "icons/icono-maskable-512.png", "lib/docx.umd.js", "lib/jszip.min.js", "lib/mammoth.browser.min.js", "lib/pdfmake.min.js", "lib/vfs_fonts.js", "lib/xlsx.full.min.js"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('registro-aula-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', e => {
  if (e.data === 'actualizar') self.skipWaiting();
  if (e.data === 'revisar') e.waitUntil(caches.open(CACHE).then(async c => {
    for (const a of ARCHIVOS) { if (!(await c.match(a))) { try { await c.add(new Request(a, { cache: 'reload' })); } catch (x) {} } }
  }));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const hit = await caches.match(r, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(r);
      if (res && res.ok && ARCHIVOS.some(a => new URL(a, self.registration.scope).pathname === new URL(r.url).pathname)) {
        const c = await caches.open(CACHE); c.put(r, res.clone());
      }
      return res;
    } catch (err) {
      if (r.mode === 'navigate') {
        const idx = (await caches.match('index.html')) || (await caches.match('./'));
        if (idx) return idx;
        return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Registro de aula</title><body style="font:17px system-ui;padding:32px;max-width:560px;margin:auto"><h2>Registro de aula</h2><p>No hay conexión a internet y la copia guardada del aplicativo no está disponible en este equipo.</p><p>Conéctate a internet y vuelve a abrir el aplicativo: se descargará y guardará otra vez. Tus datos no se borran por esto.</p></body>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
      throw err;
    }
  })());
});
