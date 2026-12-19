const CACHE = "versiculos-de-bolso-v2";

const ASSETS = [
  "./",
  "./index.html",
  "./css/styles.css",
  "./js/app.js",
  "./js/api.js",
  "./js/books.js",
  "./js/card.js",
  "./js/day.js",
  "./js/favorites.js",
  "./js/format.js",
  "./js/offline.js",
  "./js/pix.js",
  "./js/qrcode.js",
  "./js/theme.js",
  "./favicon.svg",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/og.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((chaves) => Promise.all(chaves.filter((chave) => chave !== CACHE).map((chave) => caches.delete(chave))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.method !== "GET") return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const resposta = await fetch(event.request);
      if (resposta.ok && resposta.type === "basic") {
        cache.put(event.request, resposta.clone()).catch(() => {});
      }
      return resposta;
    } catch {
      const emCache = await cache.match(event.request);
      if (emCache) return emCache;
      if (event.request.mode === "navigate") {
        const inicio = await cache.match("./index.html");
        if (inicio) return inicio;
      }
      return Response.error();
    }
  })());
});
