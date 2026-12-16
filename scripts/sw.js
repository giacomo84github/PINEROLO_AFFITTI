const scope = self.registration.scope;
const prefix = "pinerolo-affitti:" + scope + ":";
const key = prefix + version;
const optional = "pinerolo-fonti:" + scope;
const documents = new Map(
  Object.entries(archive).map(([path, item]) => {
    const url = new URL(path, scope).href;
    return [url, url + "?sha256=" + item.sha256];
  }),
);
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(key);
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
      // Conserva tra versioni solo i file scelti con impronta ancora corrente.
      const saved = await caches.open(optional);
      const current = new Set(documents.values());
      for (const req of await saved.keys())
        if (!current.has(req.url)) await saved.delete(req);
      await self.clients.claim();
    })(),
  ),
);
async function respond(req) {
  const url = req.url.split(/[?#]/)[0];
  // Nei nomi dei file "+" e "%2B" identificano lo stesso carattere.
  // Non decodificare altri delimitatori, ad esempio slash o punti interrogativi.
  const document = documents.get(url.replace(/%2b/gi, "+"));
  if (document) {
    const saved = await caches.open(optional);
    const copy = await saved.match(document);
    if (copy) return copy;
    try {
      return await fetch(req);
    } catch {
      return new Response(
        "Documento non salvato. Torna online e scaricalo da Regole e fonti.",
        {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        },
      );
    }
  }
  const cache = await caches.open(key);
  return (
    (await cache.match(url === scope ? "index.html" : url, {
      ignoreVary: true,
    })) || fetch(req)
  );
}
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method === "GET" && req.url.startsWith(scope))
    event.respondWith(respond(req));
});
