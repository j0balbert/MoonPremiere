// Minimal pass-through Service Worker so Android browsers enable full PWA installation
// while keeping all movie data and release dates fresh from the network.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Intentionally pass through to network so TMDB dates & providers are never stale.
});
