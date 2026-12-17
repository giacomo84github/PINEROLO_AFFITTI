import Decimal from "decimal.js";
import K from "./data/parametri.json" with { type: "json" };
import elements from "./data/elementi.json" with { type: "json" };
import { months } from "./dates.js";

export { K, elements };
export const types = [...Object.keys(K.massimi), "4+4"];
export const D = (x) => new Decimal(x == null || x === "" ? 0 : x);
export const round = (x, n = 2) =>
  D(x).toDecimalPlaces(n, Decimal.ROUND_HALF_UP).toNumber();
export const sum = (list) => list.reduce((v, n) => v.plus(D(n)), D(0));
export const rate = (p) => D(p).div(100);
export const inc = (x, p) => D(x).times(rate(p).plus(1));
export const labels = {
  A: "Alloggio netto",
  Mh: "Mansarda ≥ 1,60 m",
  Ml: "Mansarda < 1,60 m",
  B: "Box o autorimessa",
  C: "Cantine",
  So: "Soffitte",
  Ba: "Balconi",
  Te: "Terrazze",
  Sc: "Giardino o cortile esclusivo",
  Pc: "Posto coperto non chiuso",
  Ve: "Verande",
  altro: "Posti scoperti e altri locali",
};
export const zones = ["Centro", "Semicentro", "Periferia"];
export const bonuses = {
  b: "Nuova costruzione",
  c: "Ristrutturazione",
  d: "Classe energetica",
  e: "Acquisto arredi",
  f: "Assenza di garanzie",
  g: "Recesso a 3 mesi",
  h: "Arredo completo",
  i: "Cucina attrezzata",
  j: "Dotazioni superiori",
};
export const certItems = ["7a", "21", "22", "23"];
export const groups = [
  ["1a", "1b"],
  ["4a", "4b"],
  ["5a", "5b"],
  ["6a", "6b", "6c"],
  ["7a", "7b"],
];
export const blank = {
  version: 1,
  name: "Nuova pratica",
  address: "",
  lat: "",
  lon: "",
  zone: null,
  category: "A/2",
  cadastral: "",
  rent: "",
  extras: [],
  share: 100,
  others: [],
  owner: "",
  tenant: "",
  ownerId: "",
  tenantId: "",
  company: false,
  tenantCompany: false,
  excluded: false,
  sign: "2026-01-01",
  start: "2026-01-01",
  year: 2026,
  type: "3+2",
  registered: "",
  move: "",
  demand: "",
  end: "",
  transfer: "",
  revision: "",
  deposit: 0,
  guarantee: false,
  cert: "none",
  substitute: false,
  waiver: false,
  ...Object.fromEntries(Object.keys(labels).map((k) => [k, ""])),
  contractArea: "",
  items: [],
  baths: 0,
  interventions: false,
  effDate: "",
  ape: "Assente",
  future: "",
  study: false,
  ...Object.fromEntries(Object.keys(bonuses).map((k) => [k, 0])),
  built: "",
  works: "",
  costC: "",
  bought: "",
  costE: "",
  reason: "",
  reduction: 10,
  documented: false,
  free: "",
  offers: {},
  values: {},
  resident: false,
  resFrom: "",
  resTo: "",
  income: "",
  age: "",
  tenants: 1,
  young: false,
  isa: false,
  empty: false,
  price: "",
  purchase: "",
  sale: "",
  condo: "",
  maintenance: "",
  insurance: "",
  certificate: "",
  service: "",
  registration: "",
  energy: "",
  years: 8,
  discount: 3,
  vacant: 0,
  arrears: 0,
  legal: 0,
  release: 0,
  gap: 0,
  growth: 0,
  newCaps: {},
  cash: false,
  depositDate: "2025-01-22",
  renewYears: 4,
  opts: {},
  rates: {},
  done: {},
};
export const example = {
  ...blank,
  name: "Esempio · Piazza Vittorio Veneto",
  address: "Piazza Vittorio Veneto, Pinerolo",
  lat: 44.8873035,
  lon: 7.3323154,
  zone: 1,
  rent: 600,
  price: 150000,
  free: 650,
  cert: "two",
  substitute: true,
  waiver: true,
  documented: true,
  resident: true,
  income: 14000,
  age: 35,
  A: 60,
  B: 15,
  Ba: 8,
  C: 6,
  items: "1a 2 4b 6a 8 10 11 12 13".split(" "),
  ape: "A1",
  d: 6,
  f: 2.5,
  g: 2.5,
  i: 5,
  j: 10,
};
export function surfaces(p) {
  const k = { ...K.superfici };
  if (p.opts.parking) k.Pc = k.B;
  if (p.opts.veranda) k.Ve = k.Ba;
  const parts = Object.fromEntries(
    Object.entries(k).map(([id, f]) => [id, round(D(p[id]).mul(f))]),
  );
  const home = sum([p.A, p.Mh, p.Ml]);
  parts.Sc = Math.min(
    parts.Sc,
    round(sum([p.A, p.Mh, p.opts.cap ? parts.Ml : p.Ml])),
  );
  const conv = round(sum(Object.values(parts)));
  const base = p.opts.home ? home.toNumber() : conv;
  const i = K.soglie.findIndex(([limit]) => base <= limit);
  let mq = conv;
  if (i >= 0) {
    mq = round(D(conv).mul(K.soglie[i][1]));
    if (i && p.opts.join)
      mq = Math.max(mq, round(D(K.soglie[i - 1][0]).times(K.soglie[i - 1][1])));
  } else if (base <= (p.opts.floor ? K.piano : K.fine))
    mq = Math.max(conv, K.piano);
  const warnings = K.soglie
    .slice(0, 2)
    .some(([t]) => D(base).minus(t).abs().lte(1))
    ? ["W-SUP-NONMONO"]
    : [];
  // Compatibilità con i calcoli storici. Le pratiche guidate non usano
  // la superficie contrattuale, neppure se provengono da un vecchio backup.
  const legacy =
    !p.answers && +p.contractArea ? toleranceCheck(conv, p.contractArea) : {};
  return {
    parts,
    k,
    home: home.toNumber(),
    conv,
    mq,
    warnings,
    ...legacy,
    lift: conv ? round(D(mq).div(conv).minus(1).mul(100)) : 0,
  };
}
function toleranceCheck(conv, area) {
  const delta = D(conv).minus(area).abs().mul(100).div(area);
  const tolerance = K.tolleranze[+(+area > K.soglie[2][0])];
  return { tolerance, delta: round(delta), change: delta.gt(tolerance) };
}
export const recent = (date, ref, n) =>
  !!date && !!ref && date <= ref && date >= months(ref, -12 * n);
export function score(p, area = surfaces(p).home) {
  const errors = [],
    points = {},
    excluded = {},
    has = (id) => p.items.includes(id);
  if (
    groups.some((g) => g.filter(has).length > 1) ||
    (has("6e") && (has("6b") || has("6c")))
  )
    errors.push("E-ALT-ELEM");
  for (const id of p.items) {
    if (!Object.hasOwn(elements, id) || id === "15") continue;
    if (id === "14" && !has("13")) {
      excluded[id] = "Serve il servizio completo (13)";
      errors.push("E-SERVIZI");
      continue;
    }
    if (certItems.includes(id) && p.cert !== "two")
      excluded[id] = "Manca la certificazione bilaterale";
    else if (["21", "22", "23"].includes(id) && !p.interventions)
      excluded[id] = "Documentazione da confermare";
    else if (id === "21" && !recent(p.effDate, p.sign, K.anni[21]))
      excluded[id] = "Verificare il quinquennio";
    else if (id === "19" && area <= K.doppioIngresso)
      excluded[id] = "Alloggio fino a 100 m²";
    else if (id === "17" && (+p.h || +p.i || (+p.e && !p.opts.kitchen)))
      excluded[id] = "Arredo già valorizzato";
    else if (id === "23" && has("6d")) excluded[id] = "Punto unico con 6d";
    else points[id] = elements[id][1];
  }
  if (+p.baths !== 0 || has("15")) {
    if (
      has("15") ||
      !points[14] ||
      !Number.isInteger(+p.baths) ||
      +p.baths < 0
    ) {
      excluded[15] =
        "Servono le voci 13 e 14 e un numero intero di servizi ulteriori";
      if (!errors.includes("E-SERVIZI")) errors.push("E-SERVIZI");
    } else points[15] = round(D(p.baths).times(elements[15][1]));
  }
  if (!p.opts.lift) {
    const six = Object.keys(points)
      .filter((id) => id.startsWith("6"))
      .sort(
        (a, b) =>
          points[b] - points[a] || Number(b === "6d") - Number(a === "6d"),
      );
    for (const id of six.slice(1)) {
      delete points[id];
      excluded[id] = "Massimo delle voci 6";
    }
  }
  const P = round(sum(Object.values(points))),
    N = Object.keys(points).length;
  return {
    points,
    excluded,
    P,
    N,
    band: P >= K.punti[0] ? 1 : P >= K.punti[1] ? 2 : 3,
    j: P >= K.jP && N >= K.jN,
    errors,
  };
}
export function energy(p) {
  if (p.ape === "" && !(p.study && p.future)) return 0; // APE ignoto, ipotesi neutra esplicita nella guida
  return K.energia[p.study && p.future ? p.future : p.ape] ?? K.energia.Assente;
}
// Il modulo guidato raccoglie direttamente l’esito cumulativo del requisito.
// Il controllo dei singoli dati rimane disponibile per i casi storici.
export function qualifyingPurchase(p) {
  return (
    p.arrediDocumentabili ??
    (recent(p.bought, p.sign, K.anni.e) && +p.costE >= K.arredo)
  );
}
export function variation(p, s, base) {
  const errors = [...s.errors],
    warnings = [];
  const energyRate = energy(p);
  const max = { ...K.bonus, d: Math.max(0, energyRate) };
  const vals = Object.fromEntries(
    Object.keys(bonuses).map((k) => [k, Number(p[k])]),
  );
  for (const [k, v] of Object.entries(vals)) {
    if (
      v < 0 ||
      v > max[k] ||
      (!p.opts.partial && !"bce".includes(k) && v && v !== max[k])
    )
      errors.push("E-RANGE");
  }
  const { b, c, d, e, f, h, i, j } = vals;
  if (h && i) errors.push("E-ARR-HI");
  if (j && !s.j) errors.push("E-J-SUB");
  if (b && d > 0) errors.push("E-BD-CUM");
  if (b && !recent(p.built, p.sign, K.anni.b)) errors.push("E-B-ANNI");
  if (
    c &&
    (!recent(p.works, p.sign, K.anni.c) ||
      D(p.costC).lte(D(base).times(K.mesiC)))
  )
    errors.push("E-C-SOGLIA");
  if (e && !qualifyingPurchase(p)) errors.push("E-E-ARREDO");
  if (
    f &&
    (p.opts.either ? +p.deposit && p.guarantee : +p.deposit || p.guarantee)
  )
    errors.push("E-GARANZIE");
  if (p.opts.noEH && e && h) errors.push("E-ARR-EH");
  if (p.reason && (!+p.reduction || +p.reduction > K.minRid))
    errors.push("E-RANGE");
  if (c || e || j || p.reason || p.items.some((id) => certItems.includes(id)))
    warnings.push("W-CERT-BILATERALE");
  if ((c || e || j || p.reason) && (p.cert !== "two" || !p.documented))
    errors.push("E-CERT");
  if (p.study && !p.future) errors.push("E-CLASSE");
  if (p.ape === "Assente") warnings.push("W-APE-ASSENTE");
  const negative = energyRate < 0 && !(b && p.opts.noMinus) ? energyRate : 0;
  if (negative) vals.d = negative;
  return {
    vals,
    errors: [...new Set(errors)],
    warnings,
    negative,
    delta: round(sum(Object.values(vals))),
    maxDelta: round(
      sum(Object.keys(vals).map((k) => (vals[k] > 0 ? max[k] : vals[k]))),
    ),
  };
}
export const monthly = (mq, v, pct) => round(inc(round(D(mq).mul(v)), pct));
export function scope(p, type = p.type) {
  const errors = [],
    warnings = [];
  if (
    p.company ||
    p.excluded ||
    p.category === "A/10" ||
    !types.includes(p.type) ||
    (type !== "4+4" && p.sign < K.valido_dal)
  )
    errors.push("E-FUORI-AMBITO");
  if (p.invalidInput) errors.push("E-DATI");
  if (!p.start || !p.sign || (p.end && p.end < p.start)) errors.push("E-DATE");
  if (+p.deposit > 3 || +p.deposit < 0) errors.push("E-DEPOSITO");
  if (p.tenantCompany) warnings.push("W-CEDOLARE-IMPRESA");
  if (!p.waiver) warnings.push("W-RINUNCIA");
  return { errors, warnings };
}
export function quote(p, type = p.type, a = surfaces(p), s = score(p, a.home)) {
  const general = scope(p, type);
  if (!types.includes(type))
    return {
      ...general,
      type,
      status: "Fuori ambito",
      errors: ["E-FUORI-AMBITO"],
    };
  if (type === "4+4") {
    const errors = [...general.errors, ...(+p.free > 0 ? [] : ["E-LIBERO"])];
    return {
      ...general,
      errors,
      type,
      rent: +p.free,
      annual: round(D(p.free).mul(12)),
      status: errors.length
        ? "Da completare"
        : general.warnings.length
          ? "Condizionato"
          : "Verificato · libero",
    };
  }
  if (![1, 2, 3].includes(+p.zone))
    return {
      ...general,
      type,
      errors: [...general.errors, "E-ZONA"],
      status: "Zona da scegliere",
    };
  const z = +p.zone - 1;
  const top = K.massimi[type][z][s.band - 1],
    floor = K.minimi[s.band - 1];
  const low = p.reason ? round(inc(floor, -p.reduction)) : floor;
  const v =
    p.values[type] !== "" && p.values[type] != null ? +p.values[type] : top;
  const base = round(D(a.mq).mul(v));
  const m = variation(p, s, base);
  const errors = [...general.errors, ...m.errors];
  const warnings = [...general.warnings, ...a.warnings, ...m.warnings];
  if (p.cert !== "two") warnings.push("W-ATTESTAZIONE");
  if (!p.substitute) warnings.push("W-IMU");
  if (!a.home || Object.keys(labels).some((k) => +p[k] < 0))
    errors.push("E-SUP");
  if (v < low || v > top) errors.push("E-VALORE");
  const minDelta = p.opts.noStack && p.reason ? 0 : m.negative;
  const min = monthly(a.mq, low, minDelta);
  // A parità di spesa i lavori potrebbero non coprire 24 basi al massimo.
  let capBase = round(D(a.mq).times(top));
  if (+p.c)
    capBase = Math.min(
      capBase,
      Decimal.max(
        0,
        D(p.costC).div(K.mesiC).mul(100).ceil().minus(1).div(100),
      ).toNumber(),
    );
  const max = round(inc(capBase, m.maxDelta));
  const calc = round(inc(base, m.delta));
  const custom = p.offers[type] !== "" && p.offers[type] != null;
  const rent = custom ? +p.offers[type] : calc;
  const implicit = a.mq ? round(D(rent).div(inc(a.mq, m.delta)), 4) : 0;
  if (
    custom &&
    +p.c &&
    D(p.costC).lte(D(round(D(rent).div(inc(1, m.delta)))).mul(K.mesiC))
  )
    errors.push("E-C-SOGLIA");
  const excess = Math.max(0, round(D(rent).minus(max)));
  const verdict =
    rent > max ? "W-ECCEDENTE" : rent < min ? "W-INFERIORE" : "CONFORME";
  if (verdict !== "CONFORME") warnings.push(verdict);
  else if (
    custom &&
    (rent < monthly(a.mq, low, m.delta) || rent > monthly(a.mq, top, m.delta))
  )
    warnings.push("W-RIPARTIRE");
  const status = errors.length
    ? "Da correggere"
    : excess
      ? "Non conforme"
      : rent < min
        ? "Sotto il minimo"
        : warnings.some(
              (w) => !["W-CERT-BILATERALE", "W-SUP-NONMONO"].includes(w),
            )
          ? "Condizionato"
          : "Interpretativo";
  return {
    ...m,
    type,
    errors: [...new Set(errors)],
    warnings,
    low,
    top,
    v,
    base,
    min,
    max,
    calc,
    rent,
    annual: round(D(rent).times(12)),
    implicit,
    excess,
    yearExcess: round(D(excess).times(12)),
    verdict,
    status,
    custom,
  };
}
