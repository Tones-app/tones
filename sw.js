// TONES service worker v2: red con límite de 3,5 s; si la red tarda o falla, usa la copia guardada
const C = "tones-v4";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).catch(() => {})); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const net = fetch(e.request).then(r => {
    if (r && r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
    return r;
  });
  const cached = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./index.html"));
  const slow = new Promise(res => setTimeout(res, 3500)).then(cached);
  e.respondWith(
    Promise.race([net.catch(cached), slow.then(r => r || net)])
      .then(r => r || net)
      .catch(() => cached())
  );
});
