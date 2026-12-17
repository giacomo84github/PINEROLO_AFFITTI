import sources from "../android/sources.json" with { type: "json" };

// Solo la compilazione APK attiva le funzioni native. Nessuna pagina esterna
// riceve il canale, che Android invia all'origine locale dopo il caricamento.
export const android = import.meta.env?.MODE === "android";
export const sourceURL = (path) => (android ? sources.base : "./") + path;

let channel;
let saving = false;
let notify = () => {};

if (android) {
  window.addEventListener("message", (e) => {
    if (e.data !== "pinerolo:files" || !e.ports[0] || e.source || channel)
      return;
    channel = e.ports[0];
    channel.onmessage = ({ data }) => {
      saving = false;
      if (data === "error")
        notify("Salvataggio non riuscito. Riprova in un’altra cartella.");
    };
  });
}

// Un solo file alla volta. I blocchi riducono la memoria necessaria anche
// per la cartografia in PDF. La destinazione viene scelta nell'interfaccia Android.
export async function saveAndroid(name, blob) {
  if (!channel) return notify("Attendi l’avvio di Android e riprova.");
  if (saving) return notify("Completa prima il salvataggio in corso.");
  if (!blob.size || blob.size > 12 * 1024 * 1024)
    return notify("Dimensione del file non valida.");
  saving = true;
  try {
    channel.postMessage(JSON.stringify({ name, size: blob.size }));
    const block = 96 * 1024;
    for (let offset = 0; offset < blob.size; offset += block) {
      const bytes = new Uint8Array(
        await blob.slice(offset, offset + block).arrayBuffer(),
      );
      let raw = "";
      for (let pos = 0; pos < bytes.length; pos += 8192)
        raw += String.fromCharCode(...bytes.subarray(pos, pos + 8192));
      channel.postMessage(btoa(raw));
    }
  } catch {
    channel.postMessage("cancel");
    saving = false;
    notify("Impossibile preparare il file.");
  }
}

export function androidLinks(message) {
  notify = message;
  async function handle(event) {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin) {
      // I collegamenti esterni vengono aperti da Android nell'app adatta.
      if (link.target === "_blank") link.removeAttribute("target");
      return;
    }
    if (!/^\/(FONTI\/|DOCUMENTAZIONE\/|zone\.geojson$)/.test(url.pathname))
      return;
    event.preventDefault();
    try {
      const path = decodeURIComponent(url.pathname.slice(1));
      const { androidDocument } = await import("./documents.js");
      const bytes = await androidDocument(path, message);
      message("");
      await saveAndroid(path.split("/").at(-1), new Blob([bytes]));
    } catch (error) {
      message(error.message || "Documento non disponibile.");
    }
  }
  document.addEventListener("click", handle);
  return () => document.removeEventListener("click", handle);
}
