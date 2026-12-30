const CACHE_NAME = "sudoku-pwa-v1";
const ROOT_URL = new URL("./", self.registration.scope);
const INDEX_URL = new URL("index.html", ROOT_URL).href;
const ASSETS = [ROOT_URL.href, INDEX_URL, new URL("manifest.json", ROOT_URL).href, new URL("icon-192.png", ROOT_URL).href, new URL("icon-512.png", ROOT_URL).href, new URL("og-image.png", ROOT_URL).href];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith("sudoku-pwa-") && key !== CACHE_NAME).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const requestURL = new URL(request.url);
  const rootPath = new URL("./", self.registration.scope).pathname;
  if (requestURL.origin !== self.location.origin || !requestURL.pathname.startsWith(rootPath)) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(INDEX_URL).then((cached) => cached || caches.match(ROOT_URL.href))));
    return;
  }
  event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => {
    if (response.ok && response.type === "basic") caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone()));
    return response;
  }).catch(() => Response.error())));
});
