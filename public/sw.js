// Simple offline cache: network first, falls back to the cached copy.
const CACHE = 'segniamo-v4';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      // only our own: other apps can share this domain (github.io)
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('segniamo-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    // pages skip the browser's HTTP cache, so a reload always finds the latest version
    fetch(e.request, e.request.mode === 'navigate' ? { cache: 'no-cache' } : undefined)
      .then(async (res) => {
        if (!res.ok) return res; // never keep error pages for offline use
        // a fresh page means a new deploy: drop old bundles so the cache doesn't grow forever
        if (e.request.mode === 'navigate') await caches.delete(CACHE);
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(async () => {
        const c = await caches.open(CACHE);
        return (await c.match(e.request)) || (await c.match(self.registration.scope)) || Response.error();
      }),
  );
});
