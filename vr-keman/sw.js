// Build sırasında vite.config.js tarafından doldurulur
const VERSION = 'mx53vqxk';
const PRECACHE = ["./","./index.html","./assets/index-B_2q0d6J.js","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png"];
const CACHE = `vr-keman-${VERSION}`;
const RUNTIME = 'vr-keman-runtime'; // CDN: el modeli (webxr-input-profiles)

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== RUNTIME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Sayfa: önce ağ (güncel sürüm), yoksa önbellek
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((r) => { caches.open(CACHE).then((c) => c.put(req, r.clone())); return r; })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html'))),
    );
    return;
  }

  // Aynı origin varlıkları + CDN: önce önbellek
  if (url.origin === location.origin || url.hostname === 'cdn.jsdelivr.net') {
    const bucket = url.origin === location.origin ? CACHE : RUNTIME;
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((r) => {
        if (r.ok) { const copy = r.clone(); caches.open(bucket).then((c) => c.put(req, copy)); }
        return r;
      })),
    );
  }
});
