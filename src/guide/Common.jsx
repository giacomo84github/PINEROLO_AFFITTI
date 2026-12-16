import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleDashed,
  ListChecks,
} from "lucide-react";
import { Input, Link, euro, fmt, useApp } from "../ui.jsx";
import { free } from "./decisions.js";
export const steps = [
  ["immobile", "Indirizzo e zona"],
  ["superfici", "Superfici"],
  ["dotazioni", "Caratteristiche e dotazioni"],
  ["variazioni", "Condizioni contrattuali"],
  ["canoni", "Canone minimo e massimo"],
  ["imposte", "Imposte e guadagno netto"],
  ["confronto", "Confronto dei contratti"],
  ["documenti", "Documenti e stipula"],
  ["uffici", "Uffici e associazioni"],
  ["scadenze", "Scadenze"],
];
export const yn = [
  ["yes", "Sì"],
  ["no", "No"],
];
export const signed = (v) => (v > 0 ? "+" : "") + euro(v);
export const sqm = (v) => fmt(v) + " m²";
export function Ask({
  k,
  label,
  options = yn,
  empty = "Da definire",
  on,
  help,
}) {
  const { p, answer } = useApp();
  return (
    <Input
      label={label}
      k={k}
      obj={p.answers}
      on={(v) => (on ? on(v) : answer(k, v))}
      help={help}
      options={[["", empty], ...options]}
    />
  );
}
export function Pair({ label, children, bold = false }) {
  return (
    <div className={"pair" + (bold ? " emphasis" : "")}>
      <span>{label}</span>
      <strong>{children}</strong>
    </div>
  );
}
export function Note({ children, alert = false }) {
  return <div className={alert ? "note caution" : "note"}>{children}</div>;
}
export function Technical({ children, title = "Dettagli tecnici" }) {
  return (
    <details className="technical">
      <summary>{title}</summary>
      {children}
    </details>
  );
}
export function missing(p, r) {
  const out = [];
  const need = (test, key, label) => {
    if (test) out.push([key, label]);
  };
  need(!p.address.trim(), "immobile", "Inserisci la via e, se noto, il civico");
  need(!p.zone, "immobile", "Scegli la zona per i quattro concordati");
  need(!r.a.home, "superfici", "Indica la superficie calpestabile");
  need(
    !p.ape && !(p.study && p.future),
    "dotazioni",
    "Verifica la classe energetica",
  );
  need(
    !p.answers.furnishing || p.answers.furnishing === "conflict",
    "dotazioni",
    "Definisci l’arredamento",
  );
  need(!p.answers.services, "dotazioni", "Indica quanti bagni ci sono");
  need(!p.answers.reviewed, "dotazioni", "Verifica le altre dotazioni");
  need(
    p.deposit === "" || !p.answers.bond || !p.answers.other,
    "variazioni",
    "Decidi deposito e garanzie",
  );
  need(!p.answers.exit, "variazioni", "Scegli le condizioni di recesso");
  need(!+p.free, "canoni", "Indica il canone libero per il confronto");
  need(
    !+p.rent || p.extras.some((e) => !+e.rent),
    "imposte",
    "Inserisci le rendite catastali",
  );
  need(
    !p.start || !p.sign,
    "scadenze",
    "Indica stipula e decorrenza per le scadenze",
  );
  return out;
}
export function Progress({ section }) {
  const { advanced, setAdvanced, p, r } = useApp();
  const i = steps.findIndex(([k]) => k === section);
  const miss = missing(p, r);
  return (
    <>
      <div className="pathTop">
        <a href="#panoramica" className="homeLink">
          <ListChecks size={18} />
          {i >= 0 ? "Passo " + (i + 1) + " di 10" : "Guida all’affitto"}
        </a>
        <div className="modes" role="group" aria-label="Modalità">
          {["Semplice", "Avanzata"].map((label, n) => (
            <button
              key={label}
              aria-pressed={advanced === !!n}
              onClick={() => setAdvanced(!!n)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {i >= 0 && (
        <details className="tracker">
          <summary>
            <span className="rail">
              {steps.map(([k], n) => (
                <i key={k} className={n === i ? "now" : n < i ? "past" : ""} />
              ))}
            </span>
            {miss.length
              ? miss.length + " da verificare"
              : "Dati di base completi"}
          </summary>
          {steps.map(([k, title], n) => (
            <a key={k} className="stepLink" href={"#" + k}>
              {n + 1}. {title}
              {miss
                .filter(([s]) => s === k)
                .map(([, label]) => (
                  <small key={label}>{label}</small>
                ))}
            </a>
          ))}
        </details>
      )}
      {advanced && (
        <Note>
          Modalità avanzata. Le personalizzazioni restano salvate nella pratica
          e si applicano solo qui. In modalità semplice ricalcoliamo con le
          regole prudenti.
        </Note>
      )}
    </>
  );
}
export function FooterNav({ section }) {
  const i = steps.findIndex(([k]) => k === section);
  if (i < 0) return null;
  const next = steps[i + 1] || ["panoramica", "Riepilogo"];
  return (
    <div className="footNav">
      <a className="btn" href={"#" + (steps[i - 1]?.[0] || "panoramica")}>
        <ChevronLeft size={17} />
        Indietro
      </a>
      <a className="btn primary" href={"#" + next[0]}>
        Avanti · {next[1]}
        <ChevronRight size={17} />
      </a>
    </div>
  );
}
export function MissingRent() {
  const { p, r } = useApp();
  return (
    <Note alert>
      <b>Per stimare i concordati</b>
      {!p.zone && <Link to="immobile">Scegli la zona sulla carta</Link>}
      {!r.a.home && (
        <Link to="superfici">Inserisci i metri quadrati dell’alloggio</Link>
      )}
      {(p.company || p.category === "A/10" || p.excluded) && (
        <Link to="immobile">
          Verifica uso e proprietà. Questa locazione è fuori ambito
        </Link>
      )}
      {p.sign && p.sign < "2025-01-01" && (
        <Link to="variazioni">
          Accordo applicabile dal 2025. Controlla la data
        </Link>
      )}
      {p.end && p.start && p.end < p.start && (
        <Link to="scadenze">
          La cessazione precede l’inizio. Correggi le date
        </Link>
      )}
      {+p.deposit > 3 && (
        <Link to="variazioni">Riduci il deposito a tre mensilità o meno</Link>
      )}
      {r.s.errors.length > 0 && (
        <Link to="dotazioni">Correggi le caratteristiche incompatibili</Link>
      )}
    </Note>
  );
}
export function NeedMoney({ row }) {
  const { p, r } = useApp();
  if (row.first) return null;
  if (row.q.type !== free && !row.peak) return <MissingRent />;
  if (row.q.type === free && !+p.free)
    return <Link to="canoni">Inserisci il canone libero</Link>;
  if (r.errors.includes("E-RENDITA"))
    return (
      <Link to="imposte">Completa le rendite per calcolare IMU e netto</Link>
    );
  if (r.errors.includes("E-QUOTE"))
    return (
      <Link to="imposte">
        Controlla le quote di proprietà, il totale deve essere 100%
      </Link>
    );
  if (row.q.errors.length) return <MissingRent />;
  if (p.resFrom && p.resTo && p.resFrom > p.resTo)
    return (
      <Link to="imposte">
        La residenza termina prima di iniziare. Correggi le date per ottenere
        IMU e netto.
      </Link>
    );
  if (+p.legal > +p.arrears)
    return (
      <Link to="confronto">
        I mesi con intimazione superano la morosità. Correggi i mesi in modalità
        avanzata per calcolare il netto.
      </Link>
    );
  return (
    <Link to="imposte">
      Controlla date di residenza, anno e dati della simulazione
    </Link>
  );
}
export function State({ ok, children }) {
  const Icon = ok ? CircleCheck : CircleDashed;
  return (
    <div className="state">
      <Icon size={18} color={ok ? "#156753" : "#91540f"} />
      <span>{children}</span>
    </div>
  );
}
export function Disclaimer() {
  const { p } = useApp();
  return (
    <Note>
      <b>Stima preliminare</b>
      {!p.ape &&
        !(p.study && p.future) &&
        " Classe energetica da verificare. Stima neutra, con possibili variazioni da −5% a +6%."}
      {!p.answers.reviewed &&
        " Le dotazioni non confermate non aggiungono punti."}
      {!p.sign &&
        " Per l’età di edificio, lavori e arredi usiamo oggi come ipotesi di stipula."}
      {p.cert !== "two"
        ? " Attestazione da completare."
        : " Verifica la corrispondenza con l’attestazione."}{" "}
      Fai confermare zona, interpretazioni e importo alle associazioni prima
      della firma.
    </Note>
  );
}
