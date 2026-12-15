// Keeps the game available without a connection.
// Online: always take the fresh page. Offline or very slow: use the saved copy.
const CACHE = 'krest-nakrest-v1';

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.add(new Request('./', { cache: 'reload' })))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  // drop the copy saved under the previous name
  event.waitUntil(caches.delete('mandavoshka-v1').then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate') return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const fresh = fetch(event.request).then(response => {
      if (response.ok) cache.put('./', response.clone());
      return response;
    });
    const timeout = new Promise((resolve, reject) => setTimeout(reject, 4000));
    try {
      return await Promise.race([fresh, timeout]);
    } catch (error) {
      return (await cache.match('./')) || fresh;
    }
  })());
});
