// The site used to ship a next-pwa service worker. This replacement removes it from
// visitors' browsers: it clears the old Workbox caches, unregisters itself and reloads
// open tabs so they are served straight from the network again.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach((client) => client.navigate(client.url));
  })());
});
