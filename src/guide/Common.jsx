import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleDashed,
  ListChecks,
} from "lucide-react";
import { Input, Link, euro, fmt, useApp } from "../ui.jsx";
import { free, certificateMode } from "./decisions.js";
import { pendingEquipment } from "./equipment.js";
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
  value,
  empty = "Da definire",
  on,
  help,
}) {
  const { p, answer } = useApp();
  return (
    <Input
      label={label}
      k={k}
      obj={value === undefined ? p.answers : { [k]: value }}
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
  const pending = pendingEquipment(p);
  need(
    pending.length,
    "dotazioni",
    "Dotazioni da verificare · " + pending.length,
  );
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
  const { p, r } = useApp();
  const i = steps.findIndex(([k]) => k === section);
  const miss = missing(p, r);
  return (
    <>
      <div className="pathTop">
        <span className="homeLink">
          <ListChecks size={18} />
          {i >= 0 ? "Passo " + (i + 1) + " di 10" : "Guida all’affitto"}
        </span>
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
          {steps.map(([k, title], n) => {
            const todo = miss.filter(([s]) => s === k);
            return (
              todo.length > 0 && (
                <div key={k} className="stepLink">
                  {n + 1}. {title}
                  {todo.map(([, label]) => (
                    <small key={label}>{label}</small>
                  ))}
                </div>
              )
            );
          })}
        </details>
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
// Il percorso ha già i comandi Indietro e Avanti per i passi adiacenti.
function Hint({ to, children }) {
  const { section } = useApp();
  const index = (k) => steps.findIndex(([id]) => id === k);
  if (Math.abs(index(to) - index(section)) <= 1) return <p>{children}</p>;
  return <Link to={to}>{children}</Link>;
}
export function MissingRent() {
  const { p, r } = useApp();
  const needs = [
    [!p.zone, "immobile", "Scegli la zona sulla carta"],
    [
      p.company || p.category === "A/10" || p.excluded,
      "immobile",
      "Verifica uso e proprietà. Questa locazione è fuori ambito",
    ],
    [!r.a.home, "superfici", "Inserisci i metri quadrati dell’alloggio"],
    [
      p.sign && p.sign < "2025-01-01",
      "variazioni",
      "Accordo applicabile dal 2025. Controlla la data",
    ],
    [+p.deposit > 3, "variazioni", "Riduci il deposito a tre mensilità o meno"],
    [
      p.end && p.start && p.end < p.start,
      "scadenze",
      "La cessazione precede l’inizio. Correggi le date",
    ],
    [
      r.s.errors.length > 0,
      "dotazioni",
      "Correggi le caratteristiche incompatibili",
    ],
  ];
  return (
    <Note alert>
      <b>Per stimare i concordati</b>
      {steps.map(([key]) => {
        const messages = needs.filter(([active, k]) => active && k === key);
        return (
          messages.length > 0 && (
            <Hint key={key} to={key}>
              {messages.map(([, , msg]) => msg).join(". ")}
            </Hint>
          )
        );
      })}
    </Note>
  );
}
export function NeedMoney({ row }) {
  const { p, r } = useApp();
  if (row.first) return null;
  if (row.q.type !== free && !row.peak) return <MissingRent />;
  if (row.q.type === free && !+p.free)
    return <Hint to="canoni">Inserisci il canone libero</Hint>;
  if (r.errors.includes("E-RENDITA"))
    return (
      <Hint to="imposte">Completa le rendite per calcolare IMU e netto</Hint>
    );
  if (r.errors.includes("E-QUOTE"))
    return (
      <Hint to="imposte">
        Controlla le quote di proprietà, il totale deve essere 100%
      </Hint>
    );
  if (row.q.errors.length) return <MissingRent />;
  if (p.resFrom && p.resTo && p.resFrom > p.resTo)
    return (
      <Hint to="imposte">
        La residenza termina prima di iniziare. Correggi le date per ottenere
        IMU e netto.
      </Hint>
    );
  return (
    <Hint to="imposte">
      Controlla date di residenza, anno e dati della simulazione
    </Hint>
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
      {pendingEquipment(p).length > 0 &&
        " Le dotazioni non confermate non aggiungono punti."}
      {!p.sign &&
        " Per l’età di edificio e lavori usiamo oggi come ipotesi di stipula."}
      {certificateMode(p) === "planned"
        ? " Si ipotizza di ottenere entrambe le firme."
        : certificateMode(p) === "one"
          ? " Con una firma sono escluse le voci che richiedono due firme."
          : certificateMode(p) === "none"
            ? " Senza attestazione sono escluse le voci che richiedono due firme."
            : " Verifica la corrispondenza con l’attestazione."}{" "}
      Fai confermare zona, interpretazioni e importo alle associazioni prima
      della firma.
    </Note>
  );
}
