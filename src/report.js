import { bonuses, types, zones } from "./model.js";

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
    row("Spese", (a) => a.costs),
    row("Netto di competenza", (a) => a.net),
    row("Dopo morosità", (a) => a.received),
    row("Flusso di cassa", (a) => a.cash),
    row("Rendimento lordo", (a) => a.grossYield, "percent"),
    row("Rendimento netto", (a) => a.netYield, "percent"),
    row("Cumulato · " + p.years + " anni", (_, a) => a.total),
    row("VAN", (_, a) => a.van),
    row("TIR", (_, a) => a.tir, "percent"),
    row("4+4 di pareggio", (_, a) => a.parity),
    row("Detrazione inquilino", (a) => a.deduction),
    ["Durata minima", ...types.map((t) => +t[0] + +t[2] + " anni"), "text"],
    [
      "Attestazione e IMU",
      ...types.map((t) => (t === "4+4" ? "Solo variazioni" : "Entrambe")),
      "text",
    ],
  ];
}
export const it = (s) => (s ? s.split("-").reverse().join("/") : "—");
export function draft(p, { s, a, current: { q } }) {
  if (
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
    [
      "Zona",
      p.zone
        ? p.zone + " · " + zones[p.zone - 1]
        : "Da confermare · simulata Area 3",
    ],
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
    ["Euro/m²", String(q.custom ? q.implicit : q.v)],
    [
      "Variazioni",
      q.delta +
        "% · " +
        Object.keys(q.vals)
          .filter((k) => q.vals[k])
          .map((k) => k + ") " + bonuses[k] + " " + q.vals[k] + "%")
          .join(", "),
    ],
    ["Minimo ridotto", p.reason ? p.reason + " · " + p.reduction + "%" : "No"],
    ["Canone mensile", q.rent + " €"],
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
      "Spese",
      "Netto",
      "Morosità",
      "Cassa",
      "Flusso VAN",
    ],
    ...rows.map((a) => [
      a.y,
      a.leased,
      a.gross,
      a.ced.tax,
      a.property.tax,
      a.costs,
      a.net,
      a.loss,
      a.cash,
      a.flow,
    ]),
  ];
}
