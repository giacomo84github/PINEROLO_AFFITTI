import React, { useEffect, useRef, useState } from "react";
import { Card, fmt } from "./ui.jsx";

import { openArchive, key, downloadFile } from "./documents.js";
import { android } from "./android.js";

const size = (n) =>
  n >= 1e6 ? fmt(n / 1e6, 1) + " MB" : Math.ceil(n / 1000) + " kB";
// L'indice è incluso nell'app. I documenti vengono richiesti solo dal pulsante.
export function useArchive(offline) {
  const [index, setIndex] = useState(null);
  const [saved, setSaved] = useState(new Set());
  const [message, setMessage] = useState("");
  const [progress, setProgress] = useState(null);
  const task = useRef(null);
  useEffect(() => {
    if (!offline) return;
    (async () => {
      const entries = await (await fetch("./archivio.json")).json();
      const cache = await openArchive();
      const stored = await cache.keys();
      if (android) {
        const current = new Set(
          Object.entries(entries).map(([path, data]) => key(path, data)),
        );
        for (const req of stored)
          if (!current.has(req.url)) await cache.delete(req);
      }
      const keys = new Set(stored.map((req) => req.url));
      setSaved(
        new Set(
          Object.keys(entries).filter((path) =>
            keys.has(key(path, entries[path])),
          ),
        ),
      );
      setIndex(entries);
    })().catch(() =>
      setMessage("Archivio offline non disponibile su questo dispositivo."),
    );
    return () => task.current?.abort();
  }, [offline]);
  async function change(paths, remove = false) {
    if (!paths.length || task.current) return;
    const controller = new AbortController();
    task.current = controller;
    setMessage("");
    setProgress({ current: 0, total: paths.length });
    try {
      const cache = await openArchive();
      for (const [i, path] of paths.entries()) {
        controller.signal.throwIfAborted();
        if (remove) await cache.delete(key(path, index[path]));
        else await downloadFile(cache, path, index[path], controller.signal);
        setSaved((prev) => {
          const next = new Set(prev);
          if (remove) next.delete(path);
          else next.add(path);
          return next;
        });
        setProgress({ current: i + 1, total: paths.length });
      }
      setMessage(
        remove
          ? "Copie offline rimosse."
          : "Download completato. File verificati e disponibili offline.",
      );
    } catch (err) {
      setMessage(
        err.name === "AbortError"
          ? "Operazione interrotta. I file già scaricati restano disponibili."
          : err.name === "QuotaExceededError"
            ? "Spazio insufficiente. Rimuovi alcune copie e riprova."
            : err.name === "Error"
              ? err.message
              : "Impossibile completare l’operazione. Verifica la connessione e lo spazio e riprova.",
      );
    } finally {
      task.current = null;
      setProgress(null);
    }
  }
  return {
    index,
    saved,
    message,
    progress,
    change,
    cancel: () => task.current?.abort(),
  };
}

export function OfflineCard({ archive }) {
  const { index, saved, message, progress, change, cancel } = archive;
  return (
    <Card title="Fonti offline">
      <p>
        Calcoli, carta indicativa ed esportazioni funzionano offline dopo
        l’installazione. I documenti sono facoltativi. Scegli un gruppo oppure
        un singolo file nell’archivio. I siti degli enti richiedono la
        connessione.
      </p>
      {android && (
        <p>
          Il nome del documento apre il selettore di Android per salvarne una
          copia. Con «Scarica offline» lo conservi anche nell’app. Le fonti
          mancanti vengono richieste a GitHub, senza inviare i dati della
          pratica.
        </p>
      )}
      {!index && !message && (
        <p>
          Per scaricare le fonti attendi l’attivazione della versione offline.
        </p>
      )}
      {index &&
        [
          ["FONTI/", "fonti"],
          ["DOCUMENTAZIONE/", "documenti F01"],
        ].map(([prefix, label]) => {
          const all = Object.keys(index).filter((path) =>
            path.startsWith(prefix),
          );
          const missing = all.filter((path) => !saved.has(path));
          const bytes = missing.reduce(
            (sum, path) => sum + index[path].size,
            0,
          );
          return (
            <div key={prefix} className="row">
              <b>
                {all.length - missing.length} di {all.length} {label}{" "}
                disponibili
              </b>
              {!!missing.length && (
                <button disabled={!!progress} onClick={() => change(missing)}>
                  Scarica {label} ({size(bytes)})
                </button>
              )}
            </div>
          );
        })}
      {progress && (
        <div className="row">
          <progress
            value={progress.current}
            max={progress.total}
            aria-label="File elaborati"
          />{" "}
          {progress.current} / {progress.total}
          <button onClick={cancel}>Interrompi</button>
        </div>
      )}
      <div role="status">{message}</div>
      {saved.size > 0 && (
        <button disabled={!!progress} onClick={() => change([...saved], true)}>
          Rimuovi tutte le copie offline
        </button>
      )}
      <small>
        Lascia aperta la sezione fino al termine. Puoi riprendere dai file
        mancanti. La rimozione conserva le pratiche e i calcoli offline.
      </small>
    </Card>
  );
}

export function FileButton({ archive, path }) {
  const { index, saved, progress, change } = archive;
  if (!index?.[path]) return null;
  const active = saved.has(path);
  const label = active
    ? "Disponibile offline · Rimuovi"
    : "Scarica offline · " + size(index[path].size);
  return (
    <button
      disabled={!!progress}
      onClick={() => change([path], active)}
      aria-label={label + " · " + path.split("/").at(-1)}
    >
      {label}
    </button>
  );
}
