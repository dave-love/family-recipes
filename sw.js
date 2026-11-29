const CACHE_NAME = "family-recipes-v1";
const ASSETS = [
  "index.html",
  "recipe.html",
  "css/style.css",
  "js/index.js",
  "js/recipe.js",
  "js/register-sw.js",
  "manifest.json",
  "icons/icon-192.png",
  "icons/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);

  // Recipe data: network first, so edits show up right away; cache when offline
  if (url.pathname.endsWith("recipes.json")) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Everything else: cache first, then network.
  // ignoreSearch lets recipe.html?id=... match the cached recipe.html.
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true })
      .then(cached => cached || fetch(event.request))
  );
});
