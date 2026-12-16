import { sourceURL } from "./android.js";

const scope = new URL("./", document.baseURI).href;
export const openArchive = () => caches.open("pinerolo-fonti:" + scope);
export const key = (path, entry) =>
  new URL(path, scope).href + "?sha256=" + entry.sha256;

async function verified(res, entry) {
  if (!res.ok) throw Error("Fonte non raggiungibile. Verifica la connessione.");
  const bytes = await res.arrayBuffer();
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const hex = Array.from(hash, (b) => b.toString(16).padStart(2, "0")).join("");
  if (hex !== entry.sha256 || bytes.byteLength !== entry.size)
    throw Error("File diverso dall’inventario. Aggiorna l’app e riprova.");
  return bytes;
}

async function remote(path, signal) {
  try {
    return await fetch(sourceURL(path), {
      signal,
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw Error(
      "Documento non disponibile offline. Collegati a Internet e riprova.",
    );
  }
}

export async function downloadFile(cache, path, entry, signal) {
  const res = await remote(path, signal);
  const bytes = await verified(res, entry);
  signal.throwIfAborted();
  await cache.put(
    key(path, entry),
    new Response(bytes, {
      headers: {
        "Content-Type":
          res.headers.get("Content-Type") || "application/octet-stream",
      },
    }),
  );
}

// In Android il selettore di sistema riceve i file locali o verificati,
// senza caricare pagine esterne nella WebView.
export async function androidDocument(path, notify) {
  if (path === "zone.geojson")
    return (await fetch("./zone.geojson")).arrayBuffer();
  const index = await (await fetch("./archivio.json")).json();
  if (!Object.hasOwn(index, path)) throw Error("Documento non in archivio.");
  const entry = index[path];
  const saved = await (await openArchive()).match(key(path, entry));
  if (saved) return verified(saved, entry);
  notify("Download e verifica del documento…");
  return verified(await remote(path), entry);
}
