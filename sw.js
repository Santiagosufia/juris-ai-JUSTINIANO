/* Service worker: la app y el corpus quedan en caché para uso sin conexión. Los marcadores de versión y de lista de archivos los reemplaza scripts/build.mjs. */
const VERSION = "1d721ffe70";
const CACHE = `juris-${VERSION}`;
const ARCHIVOS = ["./","./index.html","./app.js","./styles.css","./corpus.json","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png","./Gelasio-Italic-var-LTDXQ7AD.woff","./Gelasio-var-6OEAZS4W.woff","./Inter-Bold-ZBUXCW3W.woff","./Inter-Medium-XGW6R56M.woff","./Inter-Regular-ZULO43DO.woff","./Inter-SemiBold-LRTUHJ7P.woff","./JetBrainsMono-Bold-B2UYBCMG.woff","./JetBrainsMono-Regular-AP66XSIY.woff"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("juris-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return; // nada fuera del origen propio
  if (url.pathname.endsWith("/corpus.json")) {
    // corpus: red primero (para detectar versión nueva), copia si no hay conexión
    e.respondWith(fetch(req).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); return r; }).catch(() => caches.match(req)));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).catch(() => (req.mode === "navigate" ? caches.match("./index.html") : Response.error()))));
});
