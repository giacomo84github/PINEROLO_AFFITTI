import { bonuses, types, zones, D, round } from "./model.js";

export const vacancyNote =
  "Per lo sfitto il netto include l’IMU. Di norma questa sostituisce l’IRPEF fondiaria e le addizionali. Se l’abitazione sfitta soggetta a IMU è nello stesso comune dell’abitazione principale del proprietario, il 50% del reddito fondiario concorre a IRPEF e addizionali. Queste imposte sono escluse dalla simulazione (D.Lgs. 23/2011, artt. 8 e 9, c. 9).";
export const youthNote =
  "Il TUIR (art. 16, c. 1-ter) indica i primi quattro anni di durata contrattuale. La stima prudenziale considera quattro periodi d’imposta dalla decorrenza, anche se il primo è parziale. Nessuna quota giovani nel quinto anno solare. Questa lettura va verificata in dichiarazione.";
export function comparison(p, r) {
  const row = (title, get, fmt = "money") => [
    title,
    ...r.rows.map((a) => (a.first ? get(a.first, a) : null)),
    fmt,
  ];
  return [
    ["Stato", ...r.rows.map((a) => a.q.status), "text"],
    [
      "Minimo mensile",
      ...r.rows.map((a) => (a.q.errors.length ? null : a.q.min)),
      "money",
    ],
    [
      "Massimo teorico",
      ...r.rows.map((a) => (a.q.errors.length ? null : a.q.max)),
      "money",
    ],
    [
      "Canone scelto",
      ...r.rows.map((a) => (a.q.errors.length ? null : a.q.rent)),
      "money",
    ],
    row("Lordo per quota", (a) => a.gross),
    row("Cedolare", (a) => a.ced.tax),
    row("IMU", (a) => a.property.tax),
    row("Netto dopo cedolare e IMU", (a) => a.afterTaxes),
    row("Spese ricorrenti", (a) => a.recurring),
    row("Spese una tantum", (a) => a.once),
    row("Totale spese", (a) => a.costs),
    row("Netto di competenza", (a) => a.net),
    row("Netto mensile", (a) => round(D(a.net).div(12))),
    row("Mensile equivalente 4+4", (_, a) => a.parity),
    row("Rendimento lordo", (a) => a.grossYield, "percent"),
    row("Rendimento netto", (a) => a.netYield, "percent"),
    row("Cumulato · " + p.years + " anni", (_, a) => a.total),
    ["Durata minima", ...types.map((t) => +t[0] + +t[2] + " anni"), "text"],
    row("Aliquota cedolare", (a) => a.ced.pct, "percent"),
  ];
}
export const it = (s) => (s ? s.split("-").reverse().join("/") : "—");
export const fmt = (n, d = 2) =>
  n == null
    ? "—"
    : Number(n).toLocaleString("it-IT", {
        minimumFractionDigits: d,
        maximumFractionDigits: d,
        useGrouping: "always",
      });
export const euro = (n) => (n == null ? "—" : fmt(n) + " €");
export const pct = (n) => (n == null ? "—" : fmt(n) + "%");
export function draft(p, { s, a, current: { q, plan } }, money = euro) {
  if (
    (p.answers && (!p.start || !p.sign || !p.ape)) ||
    q.type === "4+4" ||
    q.errors.length ||
    q.verdict !== "CONFORME" ||
    q.warnings.includes("W-RIPARTIRE")
  )
    return [];
  return [
    ["Stato", "Bozza · " + q.status + " · salvo verifica e attestazione"],
    ["Locatore", [p.owner, p.ownerId].join(" ")],
    ["Conduttore", [p.tenant, p.tenantId].join(" ")],
    ["Immobile", p.address + " · Pinerolo · " + p.cadastral],
    ["L. 431/98 art. 2 c. 3", q.type + " · stipula " + it(p.sign)],
    ["Deposito da confermare (Q-04)", it(p.depositDate)],
    ["Zona", p.zone + " · " + zones[p.zone - 1]],
    [
      "Superficie convenzionale",
      a.conv + " m² + " + a.lift + "% = " + a.mq + " m²",
    ],
    [
      "Elementi validi",
      s.N +
        " (" +
        Object.keys(s.points).join(", ") +
        ") · " +
        s.P +
        " punti · subfascia " +
        s.band,
    ],
    ["Valore al m²", money(q.custom ? q.implicit : q.v)],
    [
      "Variazioni",
      q.delta +
        "% · " +
        Object.keys(q.vals)
          .filter((k) => q.vals[k])
          .map((k) => k + ") " + bonuses[k] + " " + q.vals[k] + "%")
          .join(", "),
    ],
    [
      "Minimo ridotto",
      (plan ? plan.params.reason : p.reason)
        ? p.reason + " · " + p.reduction + "%"
        : "No",
    ],
    ["Canone mensile", money(q.rent)],
    [
      "Verificare",
      "Q-02, Q-04–10, Q-12, Q-14, Q-18, Q-24 · usare il modello ufficiale prima della firma.",
    ],
  ];
}
export function annualRows(rows) {
  return [
    [
      "Anno",
      "Mesi",
      "Lordo",
      "Cedolare",
      "IMU",
      "Netto dopo imposte",
      "Ricorrenti",
      "Una tantum",
      "Netto",
    ],
    ...rows.map((a) => [
      a.y,
      a.leased,
      a.gross,
      a.ced.tax,
      a.property.tax,
      a.afterTaxes,
      a.recurring,
      a.once,
      a.net,
    ]),
  ];
}
