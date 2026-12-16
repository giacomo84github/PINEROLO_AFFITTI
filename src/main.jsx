import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  House,
  Scan,
  ClipboardCheck,
  SlidersHorizontal,
  Calculator,
  Landmark,
  ChartColumn,
  CalendarDays,
  Files,
  MapPin,
  BookOpen,
  FolderOpen,
  Save,
  Download,
  Menu,
  X,
  ShieldCheck,
  ChevronDown,
  Trash2,
  Plus,
  Upload,
  FileText,
  Sheet,
} from "lucide-react";
import { Ctx, Page, Card, notice, useApp } from "./ui.jsx";
import { blank, example } from "./model.js";
import { compare } from "./finance.js";
import { exportFile, download } from "./export.js";
import { list, remove, save, validate } from "./storage.js";
import { Home, Rent, Taxes, Compare } from "./Results.jsx";
import { android, androidLinks } from "./android.js";
import "./style.css";

const section = (load, name) =>
  React.lazy(async () => ({ default: (await load())[name] }));
const property = () => import("./Property.jsx");
const resources = () => import("./Resources.jsx");
const [Property, Areas, Equipment, Changes] = [
  "Property",
  "Areas",
  "Equipment",
  "Changes",
].map((name) => section(property, name));
const [Offices, Documents, Schedule, Sources] = [
  "Offices",
  "Documents",
  "Schedule",
  "Sources",
].map((name) => section(resources, name));
const sections = [
  ["panoramica", "Panoramica", LayoutDashboard, Home],
  ["immobile", "Immobile e zona", House, Property, "Immobile"],
  ["superfici", "Superfici", Scan, Areas],
  ["dotazioni", "Dotazioni", ClipboardCheck, Equipment],
  ["variazioni", "Maggiorazioni", SlidersHorizontal, Changes],
  ["canoni", "Canoni", Calculator, Rent, "Simulazione"],
  ["imposte", "Imposte e residenza", Landmark, Taxes],
  ["confronto", "Confronto", ChartColumn, Compare],
  ["scadenze", "Scadenzario", CalendarDays, Schedule],
  ["documenti", "Documenti", Files, Documents, "Risorse"],
  ["uffici", "Uffici e associazioni", MapPin, Offices],
  ["fonti", "Regole e fonti", BookOpen, Sources],
  ["pratiche", "Le mie pratiche", FolderOpen, Practices],
];
function Practices() {
  const { p, reset, notify, offline, install, setInstall } = useApp();
  const [items, set] = useState([]);
  const refresh = () =>
    list()
      .then(set)
      .catch(() =>
        notify("Archivio locale non disponibile. Esporta la pratica JSON."),
      );
  useEffect(() => {
    refresh();
  }, []);
  return (
    <Page
      title="Le mie pratiche"
      sub={
        android
          ? "Le pratiche sono salvate in questa app sul dispositivo."
          : "Dati locali nel browser di questo dispositivo."
      }
    >
      <Card title="Archivio locale">
        <p>
          L’app non cifra le pratiche. Usa un dispositivo personale. Se cancelli
          i dati {android ? "dell’app o la disinstalli" : "del sito"} perderai
          le pratiche. Conserva una copia JSON al sicuro.
        </p>
        <div className="row">
          <button onClick={() => reset()}>
            <Plus size={16} />
            Nuova pratica
          </button>
          <button onClick={() => reset(example)}>Apri esempio</button>
          <label className="btn file">
            <Upload size={16} />
            Importa JSON
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                try {
                  if (file.size > 500000) throw Error();
                  reset(validate(JSON.parse(await file.text())));
                } catch {
                  notify("File non valido o incompatibile.");
                }
                e.target.value = "";
              }}
            />
          </label>
          <button
            onClick={() =>
              download(
                "pratica.json",
                JSON.stringify(p, null, 2),
                "application/json",
              )
            }
          >
            Esporta JSON
          </button>
        </div>
        {!items.length && (
          <p>Nessuna pratica salvata. Usa “Salva” per conservare i dati.</p>
        )}
        {items.map((item) => (
          <div className="deadline" key={item.id}>
            <button
              onClick={() => {
                try {
                  reset(validate(item.data), item.id);
                } catch {
                  notify("Pratica non valida o incompatibile.");
                }
              }}
            >
              {item.data.name || "Pratica"} ·{" "}
              {new Date(item.modified).toLocaleDateString("it")}
            </button>
            <button
              aria-label="Elimina pratica"
              onClick={async () => {
                if (confirm("Eliminare questa pratica dal dispositivo?")) {
                  await remove(item.id);
                  refresh();
                }
              }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </Card>
      {android ? (
        <Card title="Android · App e dati offline">
          <p>
            Calcoli, carta delle zone ed esportazioni sono inclusi nell’app. Per
            aggiornare, installa il nuovo APK senza disinstallare quello
            attuale. Prima di cambiare telefono esporta ogni pratica in JSON.
          </p>
          <a href="#fonti">Scegli le fonti da conservare offline</a>
        </Card>
      ) : (
        <Card title="App e dati offline">
          <p>
            {offline
              ? "Calcoli, mappa e strumenti di esportazione disponibili offline."
              : "Per la prima installazione è necessaria la connessione e la versione pubblicata in HTTPS."}{" "}
            In Chrome su Android apri il menu e scegli “Aggiungi a schermata
            Home”. Su PC usa l’icona di installazione nella barra degli
            indirizzi.
          </p>
          <a href="#fonti">Scegli le fonti da conservare offline</a>
          <div className="row">
            {install && (
              <button
                onClick={() => {
                  install.prompt();
                  setInstall(null);
                }}
              >
                Installa applicazione
              </button>
            )}
            <button
              onClick={async () => {
                try {
                  const reg = await navigator.serviceWorker.getRegistration();
                  if (!reg) throw Error();
                  await reg.update();
                  notify(
                    "Controllo eseguito. Dopo il download ricarica la pagina per usare eventuali aggiornamenti.",
                  );
                } catch {
                  notify(
                    "Aggiornamento non disponibile. Verifica la connessione.",
                  );
                }
              }}
            >
              Controlla aggiornamenti
            </button>
          </div>
        </Card>
      )}
    </Page>
  );
}
function App() {
  const [p, set] = useState(example),
    [id, setId] = useState(null),
    [dirty, mark] = useState(false),
    [geo, maps] = useState(null);
  const [hash, setHash] = useState(window.location.hash),
    [open, menu] = useState(false),
    [exporting, show] = useState(false),
    [msg, notify] = useState("");
  const [offline, ready] = useState(android),
    [install, setInstall] = useState(null);
  const dialog = useRef(),
    drawer = useRef();
  const [key, , , View] =
    sections.find(([key]) => hash === "#" + key) || sections[0];
  function patch(change) {
    set((old) => ({ ...old, ...change }));
    mark(true);
  }
  function reset(next, uuid = null) {
    if (dirty && !confirm("Lasciare la pratica senza salvare le modifiche?"))
      return;
    set(next || { ...blank });
    setId(uuid);
    mark(false);
    window.location.hash = next ? "panoramica" : "immobile";
    menu(false);
  }
  useEffect(() => {
    const change = () => {
      setHash(window.location.hash);
      menu(false);
      show(false);
      window.scrollTo(0, 0);
      document.querySelector("main")?.focus();
    };
    const prompt = (e) => {
      e.preventDefault();
      setInstall(e);
    };
    window.addEventListener("hashchange", change);
    window.addEventListener("beforeinstallprompt", prompt);
    fetch("./zone.geojson")
      .then((r) => r.json())
      .then(maps)
      .catch(() =>
        notify("Cartografia non disponibile. Seleziona la zona manualmente."),
      );
    const cleanup = android && androidLinks(notify);
    if (!android && import.meta.env.PROD && "serviceWorker" in navigator)
      navigator.serviceWorker
        .register("./sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then(() => ready(true))
        .catch(() => notify("Cache offline non disponibile"));
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("beforeinstallprompt", prompt);
      if (cleanup) cleanup();
    };
  }, []);
  useEffect(() => {
    if (!dirty) return;
    const away = (e) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", away);
    return () => window.removeEventListener("beforeunload", away);
  }, [dirty]);
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => notify(""), 5500);
      return () => clearTimeout(t);
    }
  }, [msg]);
  useEffect(() => {
    if (exporting) dialog.current.showModal();
    else dialog.current.close();
  }, [exporting]);
  useEffect(() => {
    if (open) drawer.current.showModal();
    else drawer.current.close();
  }, [open]);
  // Impedisce cicli di calcolo durante la modifica parziale di date e orizzonti.
  const safe = useMemo(() => {
    let invalidInput = false;
    try {
      validate(p);
    } catch {
      invalidInput = true;
    }
    const validDate = (v) => /^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/.test(v);
    return {
      ...p,
      invalidInput,
      year: Math.min(2099, Math.max(2025, Math.trunc(+p.year))),
      years: Math.max(1, Math.min(40, Math.trunc(+p.years))),
      renewYears: Math.min(20, Math.max(1, Math.trunc(+p.renewYears))),
      start: validDate(p.start) ? p.start : blank.start,
      sign: validDate(p.sign) ? p.sign : blank.sign,
    };
  }, [p]);
  const r = useMemo(() => compare(safe), [safe]);
  async function persist() {
    try {
      validate(p);
      const uuid = id || crypto.randomUUID();
      await save(uuid, p);
      setId(uuid);
      mark(false);
      notify("Pratica salvata sul dispositivo.");
    } catch (e) {
      notify(e.message || "Verifica i dati o esporta una copia JSON.");
    }
  }
  const nav = (
    <>
      <a href="#panoramica" className="brand" onClick={() => menu(false)}>
        <img src="./icona-192.png" alt="" />
        Pinerolo <span>Affitti</span>
      </a>
      <nav aria-label="Principale">
        {sections.map(([k, label, Icon, , group]) => (
          <React.Fragment key={k}>
            {group && <div>{group}</div>}
            <a
              href={"#" + k}
              onClick={() => menu(false)}
              aria-current={k === key ? "page" : undefined}
            >
              <Icon size={18} />
              {label}
            </a>
          </React.Fragment>
        ))}
      </nav>
      <div className="local">
        <ShieldCheck size={18} />
        Dati solo sul dispositivo
      </div>
    </>
  );
  return (
    <Ctx.Provider
      value={{
        p,
        patch,
        r,
        geo,
        reset,
        notify,
        isExample: p === example,
        offline,
        install,
        setInstall,
        safe,
      }}
    >
      <aside className="sidebar">{nav}</aside>
      <dialog className="drawer" ref={drawer} onClose={() => menu(false)}>
        <button
          className="close"
          aria-label="Chiudi menu"
          onClick={() => menu(false)}
        >
          <X />
        </button>
        {open && nav}
      </dialog>
      <div className="frame">
        <header>
          <button
            className="burger"
            aria-label="Apri menu"
            onClick={() => menu(true)}
          >
            <Menu />
          </button>
          <a href="#pratiche" className="switch">
            <FolderOpen size={18} />
            <span>
              {p.name || "Pratica senza nome"}
              {dirty ? " •" : ""}
            </span>
            <ChevronDown size={16} />
          </a>
          <div className="row">
            <button onClick={persist}>
              <Save size={16} />
              Salva
            </button>
            <button className="primary" onClick={() => show(true)}>
              <Download size={16} />
              Esporta
            </button>
          </div>
        </header>
        <main tabIndex={-1}>
          <React.Suspense fallback={<p role="status">Apertura sezione…</p>}>
            <View key={key + (key === "pratiche" ? String(dirty) : "")} />
          </React.Suspense>
          <footer>
            {notice} <a href="#fonti">Dati al 15/12/2026</a> ·{" "}
            {offline ? "Disponibile offline" : "Versione web"}
          </footer>
        </main>
      </div>
      <dialog ref={dialog} onClose={() => show(false)}>
        <div className="split">
          <h2>Esporta pratica</h2>
          <button aria-label="Chiudi" onClick={() => show(false)}>
            <X size={18} />
          </button>
        </div>
        <p>
          I file includono i dati personali della pratica. Conservali in un
          luogo sicuro.
        </p>
        {[
          [FileText, "Riepilogo PDF", "pdf"],
          [Sheet, "Confronto Excel", "xlsx"],
          [Download, "Backup JSON", "json"],
        ].map(([Icon, label, kind]) => (
          <button
            className="export"
            key={kind}
            onClick={async () => {
              try {
                if (kind === "json")
                  download(
                    "pratica.json",
                    JSON.stringify(p, null, 2),
                    "application/json",
                  );
                else {
                  validate(p);
                  await exportFile(kind, safe, r);
                }
              } catch (e) {
                notify("Esportazione non riuscita. " + e.message);
              }
              show(false);
            }}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </dialog>
      {msg && (
        <div role="status" className="toast">
          {msg}
        </div>
      )}
    </Ctx.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
