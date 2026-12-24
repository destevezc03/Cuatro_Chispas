// Red primero (para recibir mejoras) y copia guardada si no hay conexión.
const CACHE = "cuatro-chispas-v13";
const FILES = ["./", "index.html", "alto.js", "bombero.js", "apagon.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  // Solo borra cachés antiguas de esta app: otras apps del mismo dominio comparten almacén.
  e.waitUntil(caches.keys().then(ks => Promise.all(
    ks.filter(k => k.startsWith("cuatro-chispas-") && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }))));
});
