// Retirement worker: keep this URL available for previously installed versions.
// No fetch handler, credentials, responses, or cache entries are retained.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    await self.registration.unregister();
  })());
});
