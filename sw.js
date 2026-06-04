const CACHE_NAME = "Gastric-pwa-v2";
const ASSETS = [
  "./",
  "./index.html",
  "./app.js",
  "./manifest.webmanifest",
  "./favicon-32x32.png",
  "./icon-192x192.png",
  "./icon-512x512.png",
  "./apple-touch-icon.png",
];

const networkFirst = (request) => {
  return fetch(request)
    .then((response) => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      return response;
    })
    .catch(() => caches.match(request));
};

const cacheFirst = (request) => {
  return caches.match(request).then((cached) => {
    if (cached) return cached;
    return fetch(request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      })
      .catch(() => caches.match("./index.html"));
  });
};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const requestUrl = new URL(event.request.url);
  const path = requestUrl.pathname;
  const isAppShell =
    path.endsWith("/app.js") ||
    path.endsWith("/index.html") ||
    path.endsWith("/manifest.webmanifest") ||
    path === "/";

  event.respondWith(
    isAppShell ? networkFirst(event.request) : cacheFirst(event.request),
  );
});
