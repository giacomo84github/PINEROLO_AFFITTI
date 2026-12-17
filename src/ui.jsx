import React, { createContext, useContext } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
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
          if (draft === null) edit(money && editValue === "0" ? "" : editValue);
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
