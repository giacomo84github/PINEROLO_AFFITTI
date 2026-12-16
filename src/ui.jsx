import React, { createContext, useContext } from "react";
import { ArrowRight, ChevronDown, BookOpen, TriangleAlert } from "lucide-react";
import { types } from "./model.js";
import rulesText from "../DOCUMENTAZIONE/MATRICE_REGOLE_NORMATIVE.tsv?raw";
import catalog from "./data/fonti.json";
export const rules = rulesText
  .trim()
  .split("\n")
  .slice(1)
  .map((l) => l.split("\t"));
export const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
export { fmt, euro, pct } from "./report.js";
export const date = (s) => (s ? s.split("-").reverse().join("/") : "—");
export const areaName = ["Da scegliere", "Centro", "Semicentro", "Periferia"];
export const notice =
  "Stima non vincolante. Il canone concordato richiede l’attestazione delle associazioni firmatarie.";
export function Page({ title, sub, children, tools }) {
  return (
    <>
      <div className="heading">
        <div>
          <h1>{title}</h1>
          {sub && <p>{sub}</p>}
        </div>
        {tools}
      </div>
      {children}
    </>
  );
}
export function Card({ title, children, aside, className = "" }) {
  return (
    <section className={"card " + className}>
      {(title || aside) && (
        <div className="split">
          <h2>{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}
export function Link({ to, children, primary = false }) {
  return (
    <a className={primary ? "btn primary" : "jump"} href={"#" + to}>
      {children}
      <ArrowRight size={16} />
    </a>
  );
}
export function Source({ file, children }) {
  const path = catalog.find((c) =>
    c.fonte.split("/").at(-1).startsWith(file),
  )?.fonte;
  return path ? (
    <a target="_blank" rel="noopener noreferrer" href={"./" + path}>
      {children || file} ↗
    </a>
  ) : null;
}
export function Rules({ ids }) {
  const prefixes = ids.split(" ").map((k) => "R-" + k);
  const list = rules.filter(([k]) =>
    prefixes.some((prefix) => k.startsWith(prefix)),
  );
  return (
    <details className="rules">
      <summary>
        <BookOpen size={16} /> Regole e fonti · {list.length}
        <ChevronDown size={16} />
      </summary>
      {list.map(([id, , name, value, req, ex, source, level, why, q]) => (
        <article key={id}>
          <b>
            {id} · {name}
          </b>
          <p>{[value, req, ex, why, q].filter(Boolean).join(" · ")}</p>
          <small>
            {level} · {source}
          </small>
        </article>
      ))}
      <Link to="fonti">Consulta le fonti originali</Link>
    </details>
  );
}
function DecimalInput({ value, set, min, max, step, money, ...props }) {
  const [draft, edit] = React.useState(null);
  const editValue = String(value).replace(".", ",");
  const text =
    draft ??
    (money && value !== ""
      ? Number(value).toFixed(2).replace(".", ",")
      : editValue);
  const normal = text.trim().replace(",", ".");
  const invalid =
    !!text &&
    (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(normal) ||
      !Number.isFinite(+normal) ||
      +normal < min ||
      +normal > max ||
      (+step === 1 && !Number.isInteger(+normal)));
  return (
    <>
      <input
        type="text"
        inputMode={+step === 1 ? "numeric" : "decimal"}
        value={text}
        aria-invalid={invalid}
        onFocus={() => {
          if (draft === null) edit(editValue);
        }}
        onChange={(event) => {
          let raw = event.target.value.replace(/\s/g, "");
          if (/^-?\d{1,3}(?:\.\d{3})+,\d+$/.test(raw))
            raw = raw.replaceAll(".", "");
          const v = raw.replace(",", ".");
          if (!/^-?\d*(?:\.\d*)?$/.test(v) || raw.length > 16) return;
          edit(raw);
          const n = Number(v);
          set(
            v !== "" &&
              Number.isFinite(n) &&
              n >= min &&
              n <= max &&
              (+step !== 1 || Number.isInteger(n))
              ? String(n)
              : "",
          );
        }}
        onBlur={() => {
          if (!invalid) edit(null);
        }}
        {...props}
      />
      {invalid && (
        <small role="alert">
          {+step === 1 ? "Numero intero" : "Valore"} da {min} a {max}. Correggi
          il campo.
        </small>
      )}
    </>
  );
}
export function Input({
  k,
  label,
  options,
  unit,
  type = "number",
  obj,
  on,
  help,
  min = 0,
  max = 999999999,
  step = "0.01",
  ...props
}) {
  const { p, patch } = useApp();
  const value = (obj || p)[k] ?? "";
  const set = (v) => (on ? on(v) : patch({ [k]: v }));
  if (type === "check")
    return (
      <label className="check">
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => set(e.target.checked)}
          {...props}
        />
        <span>
          {label}
          {help && <small>{help}</small>}
        </span>
      </label>
    );
  return (
    <label className="field">
      <span>{label}</span>
      {options ? (
        <span className="choiceBox">
          <span aria-hidden="true">
            {options
              .map((o) => (Array.isArray(o) ? o : [o, o]))
              .find(([k]) => String(k) === String(value))?.[1] || "Seleziona"}
          </span>
          <ChevronDown size={17} aria-hidden="true" />
          <select
            value={value}
            onChange={(e) => set(e.target.value)}
            {...props}
          >
            {options.map((option) => {
              const [key, text] = Array.isArray(option)
                ? option
                : [option, option];
              return (
                <option value={key} key={key}>
                  {text}
                </option>
              );
            })}
          </select>
        </span>
      ) : (
        <span className="control">
          {type === "number" ? (
            <DecimalInput
              money={unit === "€"}
              set={set}
              value={value}
              min={min}
              max={max}
              step={step}
              {...props}
            />
          ) : (
            <input
              type={type}
              value={value}
              onChange={(e) => set(e.target.value)}
              {...(type === "date"
                ? { min: "2000-01-01", max: "2099-12-31" }
                : { maxLength: 500 })}
              {...props}
            />
          )}
          {unit && <span>{unit}</span>}
        </span>
      )}
      {help && <small>{help}</small>}
    </label>
  );
}
export function Certificate() {
  return (
    <Input
      k="cert"
      label="Attestazione di congruità"
      options={[
        ["none", "Da acquisire"],
        ["one", "Una firma"],
        ["two", "Bilaterale · proprietari e inquilini"],
      ]}
    />
  );
}
export function Check(props) {
  return <Input {...props} type="check" />;
}
export function Grid({ children }) {
  return <div className="grid">{children}</div>;
}
export function Tabs() {
  const { p, patch } = useApp();
  return (
    <div className="tabs" role="group" aria-label="Contratto selezionato">
      {types.map((t) => (
        <button
          key={t}
          aria-pressed={t === p.type}
          onClick={() => patch({ type: t })}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
export function Stats({ list }) {
  return (
    <div className="stats">
      {list.map(([k, v]) => (
        <div key={k}>
          <small>{k}</small>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  );
}
export function Table({ head, rows }) {
  return (
    <div className="scroll" tabIndex={0}>
      <table>
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, ...row], i) => (
            <tr key={i}>
              <th scope="row">{label}</th>
              {row.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export const messages = {
  "E-CLASSE": "Seleziona la classe finale documentata.",
  "E-ARR-HI": "Arredo completo e cucina non si cumulano.",
  "E-ARR-EH": "Acquisto e arredo completo esclusi insieme nelle opzioni Q-08.",
  "E-J-SUB": "Per j servono almeno 8 punti e 9 elementi.",
  "E-BD-CUM": "Scegli tra nuova costruzione e bonus energetico positivo.",
  "E-C-SOGLIA":
    "Servono lavori entro 10 anni e spesa superiore a 24 canoni base. Prova con un valore al m² inferiore.",
  "E-B-ANNI": "La costruzione deve precedere la firma di massimo 8 anni.",
  "E-E-ARREDO":
    "Verifica spesa di almeno 5.000 € e acquisto nei 5 anni precedenti.",
  "E-SERVIZI":
    "Per il secondo servizio (14) serve il bagno completo (13). Per gli ulteriori servizi (15) servono entrambi. Correggi le dotazioni.",
  "E-ALT-ELEM": "Dotazioni incompatibili. Scegli una sola alternativa.",
  "E-FUORI-AMBITO":
    "Fuori ambito. Verifica comune, categoria, parti e data di stipula.",
  "E-GARANZIE": "Il bonus f non è compatibile con le garanzie richieste.",
  "E-RANGE": "Percentuale non ammessa. Controlla i limiti e le opzioni.",
  "E-CERT":
    "Servono doppia firma e conferma delle motivazioni e dei documenti.",
  "E-DEPOSITO": "Deposito massimo di tre mensilità.",
  "E-SUP": "Inserisci la superficie netta.",
  "E-VALORE": "Il valore scelto al m² è fuori dall’intervallo.",
  "E-LIBERO": "Indica il canone mensile del 4+4 in Canoni.",
  "E-DATE": "Verifica firma, decorrenza e risoluzione.",
  "E-RENDITA": "Inserisci le rendite catastali in Immobile.",
  "E-QUOTE": "Verifica le quote dei comproprietari.",
  "E-DATI": "Verifica i campi evidenziati, le date e i limiti numerici.",
  "W-ATTESTAZIONE":
    "Senza attestazione bilaterale i benefici sono a rischio. Cedolare ridotta simulata solo come ipotesi.",
  "W-IMU":
    "Senza dichiarazione sostitutiva non si applica l’aliquota comunale agevolata.",
  "W-RINUNCIA":
    "Per la cedolare serve la rinuncia espressa agli aggiornamenti o la raccomandata preventiva.",
  "W-SUP-NONMONO":
    "Presso 41 e 51 m² una superficie maggiore può dare un canone minore.",
  "W-APE-ASSENTE":
    "APE mancante. Riduzione del 5% salvo classe finale documentata o alternativa Q-18. Verifica le sanzioni.",
  "W-ECCEDENTE":
    "Eccedenza nulla, possibile restituzione entro sei mesi dalla riconsegna (art. 13 L. 431/98).",
  "W-INFERIORE":
    "Fuori fascia. Riporta il canone ai minimi o verifica la riduzione motivata. Benefici a rischio.",
  "W-RIPARTIRE":
    "Importo entro i limiti teorici, ma incoerente con le percentuali applicate. Ridistribuisci le maggiorazioni.",
  "E-ZONA":
    "Scegli la zona in Immobile e zona per calcolare i canoni concordati.",
  "W-CERT-BILATERALE":
    "Necessaria la firma delle associazioni di entrambe le parti per gli elementi o le variazioni selezionati.",
  "W-CEDOLARE-IMPRESA":
    "Conduttore professionale. Ammissibilità della cedolare contestata, verificare Q-11.",
  "W-DATI-SCADUTI":
    "Aliquote non verificate dal 2027. Si usano le ultime disponibili o quelle inserite manualmente (Q-01).",
};
export function Alerts({ codes = [] }) {
  return [...new Set(codes)].map((k) => (
    <div
      key={k}
      className={
        "alert " + (k.startsWith("E-") || k === "W-ECCEDENTE" ? "bad" : "")
      }
    >
      <TriangleAlert size={18} />
      <span>
        <b>{k}</b> {messages[k]}
      </span>
    </div>
  ));
}
