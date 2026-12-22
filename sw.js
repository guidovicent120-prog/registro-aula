/* Service worker del Registro de aula: guarda el aplicativo en el equipo para usarlo sin internet. */
const VERSION = '2026.12.21-1920-dc7122a9';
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

self.addEventListener('message', e => { if (e.data === 'actualizar') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => {
    if (hit) return hit;
    if (r.mode === 'navigate') return caches.match('index.html');
    return fetch(r);
  }));
});
