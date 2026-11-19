// Service worker minimal : requise pour l'installabilité PWA.
// Pas de cache — le bundle Vite est hashé, un cache hors-ligne casserait les mises à jour.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  event.respondWith(fetch(event.request));
});
