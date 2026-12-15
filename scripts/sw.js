const prefix = "pinerolo-affitti:" + self.registration.scope + ":";
const key = prefix + version;
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(key);
      // Risorse in gruppi per non saturare la connessione mobile.
      for (let i = 0; i < files.length; i += 8)
        await cache.addAll(
          files.slice(i, i + 8).map((f) => new Request(f, { cache: "reload" })),
        );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const old of await caches.keys())
        if (old.startsWith(prefix) && old !== key) await caches.delete(old);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope))
    return;
  const target =
    req.url.split(/[?#]/)[0] === self.registration.scope ? "index.html" : req;
  event.respondWith(
    caches
      .open(key)
      .then(
        async (c) =>
          (await c.match(target, { ignoreSearch: true, ignoreVary: true })) ||
          fetch(req),
      ),
  );
});
