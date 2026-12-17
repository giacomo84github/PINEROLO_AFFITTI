import { linkedItems, furnitureAnswer } from "./equipment.js";
import {
  blank,
  qualifyingPurchase,
  K,
  D,
  score,
  quote,
  round,
  surfaces,
  energy,
  recent,
  types,
  bonuses,
  inc,
  sum,
  labels,
} from "../model.js";
import { annual, compare } from "../finance.js";
import { validate } from "../storage.js";

export const today = () => new Date().toLocaleDateString("sv-SE");
export const contracts = types.slice(0, 4);
export const free = "4+4";
const zero = Object.fromEntries(Object.keys(bonuses).map((k) => [k, 0]));
export function fresh() {
  return {
    ...blank,
    answers: { periodcondo: "month" },
    condo: 0,
    maintenance: 0,
    insurance: 0,
    energy: 0,
    service: 0,
    registration: 0,
    certificate: 0,
    sign: "",
    start: "",
    deposit: "",
    ape: "",
    reduction: 0,
    year: Math.min(2099, Math.max(2025, +today().slice(0, 4))),
    years: 5,
  };
}
// Un'assenza impostata automaticamente e lo zero di deposito delle vecchie
// versioni non dimostrano che il proprietario abbia risposto alla domanda.
export function migrate(data) {
  const p = validate(data);
  if (p.answers) return p;
  const conflict = !!(+p.h && +p.i);
  const answers = {
    legacy: "yes",
    furnishing: conflict
      ? "conflict"
      : +p.h
        ? "full"
        : +p.i || p.items.includes("17")
          ? "kitchen"
          : +p.e
            ? "part"
            : "",
    renovation: p.works || p.costC ? "yes" : "",
    purchase: p.bought || p.costE ? "yes" : "",
    exit: +p.g ? "yes" : "",
    bond: p.guarantee ? "yes" : +p.f ? "no" : "",
    other: +p.f ? "no" : "",
    resident: p.resident ? "yes" : "",
    substitute: p.substitute ? "yes" : "",
    waiver: p.waiver ? "yes" : "",
    kitchen: p.items.includes("17") || +p.i ? "yes" : "",
    oldEnergy: p.ape === "Assente" ? "yes" : "",
    services: p.items.includes("13")
      ? String(p.items.includes("14") ? 2 + Number(p.baths) : 1)
      : "",
    legacyRates: Object.keys(bonuses)
      .filter((k) => +p[k])
      .map((k) => bonuses[k] + " " + p[k] + "%")
      .join(", "),
  };
  for (const key of ["b", "c", "e"])
    if (+p[key] && +p[key] < K.bonus[key]) {
      answers["pct" + key] = String(p[key]);
      answers.note =
        "Percentuali importate dalla pratica precedente, da riconfermare.";
    }
  if (p.reason && +p.reduction) {
    answers.pctMin = String(p.reduction);
    answers.note =
      "Riduzione importata, verificare la motivazione in contratto.";
  }
  if (
    (p.items.includes("14") && !p.items.includes("13")) ||
    (+p.baths && !p.items.includes("14"))
  ) {
    answers.services = "";
    answers.reviewBathrooms = "yes";
  }
  return {
    ...p,
    ...zero,
    answers,
    ape: answers.oldEnergy ? "" : p.ape,
    deposit: +p.deposit || +p.f ? p.deposit : "",
    reduction: p.reason ? p.reduction : 0,
  };
}
// Le vecchie pratiche chiamavano “none” anche la voce “Da acquisire”.
// Solo un’esplicita rinuncia nella nuova guida significa senza attestazione.
export function certificateMode(p) {
  if (p.cert === "two" || p.cert === "one") return p.cert;
  return p.answers?.attestation === "none" ? "none" : "planned";
}
export function bilateralPlan(p) {
  return ["two", "planned"].includes(certificateMode(p));
}
export function normalize(raw) {
  const p = { ...raw },
    ans = p.answers;
  p.year = Math.min(2099, Math.max(2025, Math.trunc(+p.year) || 2026));
  p.years = Math.min(40, Math.max(1, Math.trunc(+p.years) || 1));
  p.renewYears = Math.min(20, Math.max(1, Math.trunc(+p.renewYears) || 4));
  const validDate = (d) => /^20\d\d-\d\d-\d\d$/.test(d);
  p.sign = validDate(p.sign) ? p.sign : today();
  p.start = validDate(p.start) ? p.start : p.year + "-01-01";
  Object.assign(p, {
    contractArea: "",
    rates: {},
    opts: {},
    values: {},
    depositDate: blank.depositDate,
    cash: false,
    discount: 3,
    vacant: 0,
    arrears: 0,
    legal: 0,
    release: 0,
    gap: 0,
    growth: 0,
    newCaps: {},
    isa: false,
    income: "",
    purchase: "",
    sale: "",
    renewYears: 4,
  });
  p.guarantee = ans.bond === "yes" || ans.other === "yes";
  p.items = linkedItems(p).filter((id) => !["13", "14", "17"].includes(id));
  const n = +ans.services;
  if (Number.isInteger(n) && n > 0 && n <= 100) p.items.push("13");
  if (p.items.includes("13") && n > 1) p.items.push("14");
  p.baths = p.items.includes("14") ? n - 2 : 0;
  if (
    ans.furnishing === "kitchen" ||
    (ans.furnishing === "full" && ans.kitchen === "yes")
  )
    p.items.push("17");
  p.arrediDocumentabili =
    ["part", "kitchen", "full"].includes(ans.furnishing) &&
    furnitureAnswer(raw) === "yes";
  if (ans.renovation !== "yes") {
    p.works = "";
    p.costC = "";
  }
  if (!p.study) p.future = "";
  if (!p.future) p.study = false;
  if (!p.resident) {
    p.resFrom = "";
    p.resTo = "";
  }
  p.reduction = p.reason ? K.minRid : 0;
  return { ...p, ...zero };
}

export const pendingDocs = (p) => p.cert !== "two" || !p.documented;
export function eligibility(p) {
  const a = p.answers,
    full = a.furnishing === "full";
  const guarantee =
    p.deposit !== "" && +p.deposit === 0 && a.bond === "no" && a.other === "no";
  return {
    b: recent(p.built, p.sign, K.anni.b),
    c: recent(p.works, p.sign, K.anni.c) && +p.costC > 0,
    d: energy(p) > 0,
    e: qualifyingPurchase(p),
    f: guarantee,
    g: a.exit === "yes",
    h: full,
    i: p.items.includes("17"),
  };
}
function choices(yes, optional = true) {
  return !yes ? [0] : optional ? [yes, 0] : [yes];
}
// L'attestazione ipotizzata è confinata al singolo preventivo. Il profilo
// fiscale e la pratica salvata leggono esclusivamente i fatti originali.
export function candidates(
  p,
  type,
  { proof = false, baseOnly = false, all = false, band, lowest = false } = {},
) {
  const a = surfaces(p);
  if (!+p.zone || a.home <= 0 || Object.keys(labels).some((k) => +p[k] < 0))
    return [];
  const bilateral = bilateralPlan(p);
  const proved = bilateral && (!proof || !pendingDocs(p));
  const facts = eligibility(p);
  const limit = (k) =>
    baseOnly ||
    (lowest && !"hi".includes(k)) ||
    !facts[k] ||
    (!proved && ["c", "e"].includes(k))
      ? 0
      : k === "d"
        ? energy(p)
        : K.bonus[k];
  const reason = proved ? p.reason : "";
  const start = {
    ...p,
    ...zero,
    type,
    reason,
    reduction: reason ? K.minRid : 0,
    values: {},
    offers: {},
  };
  if (!proof && bilateral)
    Object.assign(start, {
      cert: "two",
      interventions: true,
      documented: true,
    });
  const rents = [];
  const apparel = [
    {},
    ...(limit("h") ? [{ h: limit("h") }] : []),
    ...(limit("i") ? [{ i: limit("i") }] : []),
  ];
  const thermal = [
    ...(limit("b") ? [{ b: limit("b") }] : []),
    ...(limit("d") ? [{ d: limit("d") }] : []),
  ];
  if (!thermal.length || all || limit("c")) thermal.push({});
  for (const furniture of apparel)
    for (const e of choices(limit("e"))) {
      if (furniture.h && e && p.opts.noEH) continue;
      const current = { ...start, ...furniture, e };
      const s = score(current, a.home);
      if (s.errors.length) continue;
      if (band) {
        s.band = band;
        s.j = false;
      } // solo scenari separati, nessuna dotazione attribuita
      const j = s.j && !baseOnly && !lowest && proved ? K.bonus.j : 0;
      const top = K.massimi[type][+p.zone - 1][s.band - 1];
      const floor = K.minimi[s.band - 1];
      const low = reason ? round(inc(floor, -start.reduction)) : floor;
      for (const therm of thermal)
        for (const f of choices(limit("f"), all))
          for (const g of choices(limit("g"), all))
            for (const high of choices(j, all))
              for (const c of choices(limit("c"))) {
                const params = { ...current, ...therm, f, g, j: high, c };
                if (c) {
                  // Massima base al centesimo strettamente inferiore a spesa / 24.
                  const cap = D(p.costC)
                    .times(100)
                    .div(K.mesiC)
                    .ceil()
                    .minus(1)
                    .div(100);
                  if (cap.lt(round(D(a.mq).mul(low)))) continue;
                  if (cap.lt(round(D(a.mq).mul(top))))
                    params.values = {
                      [type]: Math.max(low, cap.div(a.mq).toNumber()),
                    };
                }
                const q = quote(params, type, a, s);
                if (q.errors.length) continue;
                const minFixed = Math.max(
                  q.min,
                  round(inc(round(D(low).times(a.mq)), q.delta)),
                );
                const ceiling = q.calc;
                rents.push({
                  params,
                  q: { ...q, max: ceiling },
                  s,
                  minFixed,
                  ceiling,
                });
              }
    }
  return rents.sort((a, b) => b.ceiling - a.ceiling || a.q.delta - b.q.delta);
}
export function best(p, type, options) {
  return candidates(p, type, options)[0];
}
// Un’unica ipotesi per tutte le proiezioni. La firma singola conserva
// soltanto i benefici nazionali nell’ipotesi da confermare (Q-02).
function taxes(p, mode = certificateMode(p)) {
  return {
    ...p,
    cert: mode === "planned" ? "two" : mode,
    ordinaryCedolare: mode === "none",
    opts: { ...p.opts, single: mode === "one" },
  };
}
function bilateralScenario(p) {
  return {
    ...p,
    cert: "two",
    answers: { ...p.answers, attestation: "planned" },
  };
}
function pick(p, type) {
  if (type === free) return { q: quote(p, type), taxInput: p };
  const placeholder = () => ({
    q: {
      ...quote(p, type),
      status: !p.zone ? "Zona da scegliere" : "Da completare",
    },
  });
  const possible = candidates(p, type);
  if (!possible.length) return placeholder();
  const peak = possible[0],
    baseline = best(p, type, { baseOnly: true }),
    actual = best(p, type, { proof: true });
  const selected = peak;
  const bilateral = bilateralPlan(p) ? peak : best(bilateralScenario(p), type);
  const offer = p.offers[type],
    checking = offer != null && offer !== "";
  let hit = selected;
  let calculated = selected.q;
  // Il punto cucina può alzare la fascia anche quando si rinuncia agli aumenti.
  // Se lo si perde, per quella fascia inferiore va realmente usato il relativo aumento.
  const floorCases = p.items.includes("17")
    ? candidates(p, type, { lowest: true })
    : [baseline];
  const min = Math.min(...floorCases.map((x) => x.minFixed));
  const max = selected.ceiling;
  if (checking && +offer <= max && +offer >= min) {
    if (+offer < selected.minFixed)
      hit = candidates(p, type, { all: true }).find(
        (x) => x.minFixed <= +offer && x.ceiling >= +offer,
      );
    if (hit) {
      calculated = quote(
        { ...hit.params, offers: { [type]: offer } },
        type,
        undefined,
        hit.s,
      );
      calculated.base = round(D(offer).div(inc(1, calculated.delta)));
    }
  }
  const rejected = checking && (+offer > max || +offer < min || !hit);
  const invalid =
    calculated.errors.length ||
    calculated.warnings.includes("W-RIPARTIRE") ||
    (calculated.calc > max && !checking);
  if (invalid || rejected) {
    hit = selected;
    calculated = selected.q;
  }
  const plan = hit || selected;
  const docNeeded = !!(
    plan.q.vals.c ||
    plan.q.vals.e ||
    plan.q.vals.j ||
    plan.params.reason
  );
  const interventionProof = Object.keys(plan.s.points).some((k) =>
    ["21", "22", "23"].includes(k),
  );
  const q = {
    ...calculated,
    min,
    max,
    status: "Stima condizionata",
    errors: [],
    warnings: [
      ...new Set([
        ...calculated.warnings,
        ...(p.cert !== "two" ? ["W-ATTESTAZIONE"] : []),
      ]),
    ],
  };
  const excess = checking ? Math.max(0, round(D(offer).minus(max))) : 0;
  return {
    q,
    possible,
    selected,
    plan,
    peak,
    actual,
    baseline,
    docNeeded,
    interventionProof,
    min,
    max,
    offer,
    checking,
    rejected,
    invalid: !!invalid,
    excess,
    taxInput: taxes(p),
    bilateral,
  };
}

export function simulate(p) {
  const byType = Object.fromEntries(types.map((t) => [t, pick(p, t)]));
  if (p.opts.limitExtension) {
    for (const t of contracts)
      if (byType[t].taxInput)
        byType[t].taxInput.extensionCap = byType[contracts[0]].peak?.ceiling;
  }
  const r = compare(p, byType);
  for (const row of r.rows) {
    const t = row.q.type,
      info = byType[t];
    Object.assign(row, info);
    if (!row.first) {
      if (
        r.errors.length === 1 &&
        r.errors[0] === "E-RENDITA" &&
        !row.q.errors.length &&
        row.q.rent > 0
      ) {
        const provisional = annual(
          { ...info.taxInput, rent: 0, extras: [] },
          t,
          row.q.rent,
        );
        row.beforeImu = { gross: provisional.gross, ced: provisional.ced };
      }
      continue;
    }
    // I benefici restano separati in assenza dei requisiti dichiarati.
    const allowed =
      p.cert === "two" &&
      (!info.docNeeded || !pendingDocs(p)) &&
      (!info.interventionProof || p.interventions);
    const at = (data) => annual(data, t, row.q.rent);
    const reference = at(taxes(p, "none"));
    const actual = t === free || allowed ? row.first : reference;
    const tax = (a) => sum([a.ced.tax, a.property.tax]);
    row.currentTax = actual;
    row.taxConfirmed = t === free || allowed;
    row.saving = round(tax(actual).minus(tax(row.first)));
    row.advantage = round(tax(reference).minus(tax(row.first)));
    if (t !== free) {
      // A parità di canone e degli altri requisiti, isolare il costo
      // fiscale della scelta. Mai sommare perdite di canone a imposte.
      const signed = at(taxes(p, "two"));
      const target = at({
        ...taxes(p, "two"),
        resident: true,
        substitute: true,
        resFrom: p.resident ? p.resFrom : "",
        resTo: p.resident ? p.resTo : "",
      });
      const loss = (a, b) => {
        const ced = round(D(a.ced.tax).minus(b.ced.tax));
        const imu = round(D(a.property.tax).minus(b.property.tax));
        const year = round(sum([ced, imu]));
        return { ced, imu, year, month: round(D(year).div(12)) };
      };
      row.loss = loss(row.first, signed);
      row.risk = loss(reference, row.first);
      row.target = target;
      row.additional = loss(row.first, target);
    }
    row.costTotal = round(sum(row.years.map((a) => a.costs)));
    row.netTotal = round(sum(row.years.map((y) => y.net)));
    row.taxTotal = round(
      sum(row.years.flatMap((y) => [y.property.tax, y.ced.tax])),
    );
    row.grossTotal = round(sum(row.years.map((y) => y.gross)));
    if (t !== free && row.first.leased === 12 && !+p.arrears) {
      const freeAnnual = annual(p, free, row.q.rent);
      const needed = D(row.first.net)
        .add(freeAnnual.property.tax)
        .add(freeAnnual.costs)
        .times(100)
        .div(p.share);
      const pct = D(K.cedolare[1]).div(100);
      const floor = sum([p.rent, ...p.extras.map((e) => e.rent)]).times(
        K.rivalutazione,
      );
      if (needed.lt(floor.mul(D(1).minus(pct))))
        row.parity = round(needed.add(floor.mul(pct)).div(12));
      else row.parity = round(needed.div(D(1).minus(pct)).div(12));
    } else row.parity = null;
  }
  const focus = r.current.plan ? r.current : r.rows[0];
  r.s =
    focus.plan?.s ||
    score(bilateralPlan(p) ? { ...p, cert: "two", interventions: true } : p);
  r.focus = focus;
  r.simulation = true;
  r.fiscalNote =
    {
      planned:
        "Attestazione bilaterale prevista alla stipula, non ancora acquisita. Benefici nazionali ipotizzati.",
      two: "Attestazione bilaterale indicata. Verificare le prove dei requisiti.",
      one: "Firma singola. Benefici nazionali ipotizzati solo se riconosciuti, senza aliquota comunale agevolata.",
      none: "Senza attestazione. Cedolare al 21% e IMU senza riduzioni come riferimento prudenziale.",
    }[certificateMode(p)] +
    " Per i concordati l’aliquota comunale agevolata richiede due firme, residenza o dimora e dichiarazione IMU.";
  return r;
}
export function impact(p, type, k, current) {
  const dependent = { B: "1a", Pc: "1a", C: "2", So: "3", Sc: "7b", Ve: "18" };
  let linked = dependent[k];
  if (p.answers.featureparking === "private" && linked === "1a") linked = null;
  if (k === "altro")
    linked = p.answers.featureparking === "private" ? "1a" : "1b";
  const without = {
    ...p,
    [k]: "",
    items: p.items.filter(
      (id) =>
        id !== linked ||
        (id === "1a" && ((k === "B" && +p.Pc) || (k === "Pc" && +p.B))),
    ),
  };
  const minus = best(without, type);
  if (!current) return null;
  if (!minus && surfaces(without).home > 0) return null;
  const diff = round(D(current.ceiling).minus(minus?.ceiling || 0));
  return {
    diff,
    annual: round(D(diff).times(12)),
    points: round(D(current.s.P).minus(minus?.s.P || 0)),
    before: surfaces(without),
  };
}
// Il delta è la differenza tra due canoni arrotondati sulla stessa base.
// In questo modo si include anche il centesimo dovuto agli altri aumenti.
export function clauseImpact(row) {
  const q = row.peak?.q;
  if (!q) return null;
  const percent = round(sum([q.vals.f, q.vals.g]));
  const without = round(inc(q.base, D(q.delta).minus(percent)));
  const month = round(D(q.calc).minus(without));
  return { percent, month, year: round(D(month).mul(12)) };
}
export function alternatives(p, row) {
  if (!row.peak) return [];
  const t = row.q.type;
  const options = [];
  const add = (name, patch, docs, cost, group) => {
    const alt = { ...p, ...patch, answers: { ...p.answers, ...patch.answers } };
    const candidate = best(alt, t);
    if (!candidate) return;
    if (typeof cost === "function") cost = cost(candidate);
    const delta = round(D(candidate.ceiling).minus(row.peak.ceiling));
    const net =
      row.first &&
      round(
        D(annual(taxes(alt), t, candidate.ceiling).net).minus(
          annual(taxes(p), t, row.peak.ceiling).net,
        ),
      );
    if (delta > 0)
      options.push({ name, docs, cost, group, delta, net, candidate });
  };
  const a = p.answers;
  const noGuarantees = {
    deposit: "0",
    guarantee: false,
    answers: { bond: "no", other: "no" },
  };
  const early = { exit: "yes" };
  if (!row.peak.q.vals.f)
    add(
      "Rinuncia a deposito e a tutte le garanzie",
      noGuarantees,
      "Clausola espressa, conferma delle associazioni",
      "Rischio di insolvenza a tuo carico",
      "Clausole",
    );
  if (!row.peak.q.vals.g)
    add(
      "Concedi il recesso libero con tre mesi di preavviso",
      { answers: early },
      "Clausola espressa",
      "Possibile sfitto anticipato",
      "Clausole",
    );
  const clauses = {
    ...noGuarantees,
    answers: { ...noGuarantees.answers, ...early },
  };
  if (!row.peak.q.vals.g && !row.peak.q.vals.f)
    add(
      "Rinuncia alle garanzie e recesso libero insieme",
      clauses,
      "Indica entrambe le clausole nel contratto",
      "Valuta tutela e durata degli incassi",
      "Clausole",
    );
  {
    const enhancements = [
      ["10", "Installa un videocitofono", "Fattura e foto"],
      [
        "11",
        "Installa una porta blindata con telaio metallico",
        "Fattura e foto",
      ],
      [
        "12",
        "Monta doppi vetri su tutte le aperture esterne",
        "Schede tecniche e fatture",
      ],
      ["5a", "Installa un climatizzatore fisso", "Dichiarazione dell’impianto"],
      [
        "16",
        "Realizza una lavanderia con lavabo",
        "Planimetria e verifiche edilizie",
      ],
    ];
    const extended = [...p.items];
    for (const [id, title, doc] of enhancements) {
      if (p.items.includes(id)) continue;
      const items = p.items.filter((k) => id !== "5a" || k !== "5b").concat(id);
      add(title, { items }, doc, "Richiedi preventivo", "Interventi");
      extended.push(id);
    }
    const allItems = extended.filter((k) => k !== "5b");
    const furniture = { furnishing: "full", kitchen: "yes" };
    // Solo scenari futuri. Lavori e acquisti ipotizzati alla stipula,
    // con spesa minima sufficiente, senza memorizzarli nella pratica.
    const currency = new Intl.NumberFormat("it-IT", {
      style: "currency",
      currency: "EUR",
      useGrouping: "always",
    });
    const energyUpgrade = { ape: "A4", study: false, future: "" };
    const newFurniture = {
      arrediDocumentabili: true,
      answers: { ...furniture, furnitureProof: "yes" },
      items: [...new Set([...p.items, "17"])],
    };
    const workLimit = round(
      D(surfaces(p).mq).mul(K.massimi[t][+p.zone - 1][0]),
    );
    const renovation = {
      works: p.sign,
      costC: round(D(workLimit).times(K.mesiC).plus(0.01)),
    };
    const needed = (c) => currency.format(round(D(c.q.base).times(K.mesiC)));
    add(
      "Porta l’alloggio in classe A4 prima di affittarlo",
      energyUpgrade,
      "Nuovo APE. L’aumento è alternativo alla nuova costruzione",
      "Verifica la fattibilità e richiedi preventivi",
      "Interventi",
    );
    if (bilateralPlan(p))
      add(
        "Ristruttura entro la stipula superando 24 canoni base",
        renovation,
        "Fatture, motivazione e due firme. L’aumento è discrezionale",
        (c) => "Spesa superiore a " + needed(c),
        "Interventi",
      );
    if (bilateralPlan(p))
      add(
        "Acquista l’arredo completo di cucina entro la stipula",
        newFurniture,
        "Fatture, foto, inventario e due firme. Verifica il cumulo fra acquisto e arredo completo",
        "Almeno " + currency.format(K.arredo),
        "Interventi",
      );
    if (!["kitchen", "full"].includes(a.furnishing))
      add(
        "Installa una cucina con frigorifero e lavatrice",
        {
          items: [...new Set([...p.items, "17"])],
          answers: { furnishing: "kitchen" },
        },
        "Inventario firmato. Scelta tra punto e aumento per cucina",
        "Richiedi preventivo",
        "Interventi",
      );
    add(
      "Arreda l’alloggio completo di cucina",
      { items: [...new Set([...p.items, "17"])], answers: furniture },
      "Inventario firmato, controlla il punteggio cucina",
      "Richiedi preventivo",
      "Interventi",
    );
    const changes = [
      !row.peak.q.vals.f && "rinuncia alle garanzie",
      !row.peak.q.vals.g && "recesso libero a tre mesi",
      !row.peak.q.vals.c && "ristrutturazione",
      (!p.items.includes("21") || p.ape !== "A4") &&
        "efficientamento fino alla classe A4",
      (!p.arrediDocumentabili ||
        a.furnishing !== "full" ||
        a.kitchen !== "yes") &&
        "acquisto di arredo completo con cucina",
      ...enhancements
        .filter(([id]) => !p.items.includes(id))
        .map(([, name]) => name.toLowerCase()),
    ].filter(Boolean);
    if (bilateralPlan(p))
      add(
        "Valuta insieme gli interventi e le clausole mancanti",
        {
          ...clauses,
          ...newFurniture,
          ...renovation,
          ...energyUpgrade,
          items: [...new Set([...allItems, "17", "21"])],
          effDate: p.sign,
          answers: {
            ...clauses.answers,
            ...newFurniture.answers,
            renovation: "yes",
          },
        },
        "Ipotesi da realizzare entro la stipula. " +
          changes.join(", ") +
          ". Occorrono inventario, fatture, APE e attestazione bilaterale. Verifica costi, cumuli e fattibilità",
        (c) =>
          [
            c.q.vals.c ? "Lavori oltre " + needed(c) : "",
            c.q.vals.e ? "Arredi da " + currency.format(K.arredo) : "",
            "Altri costi da preventivare",
          ]
            .filter(Boolean)
            .join(" · "),
        "Interventi",
      );
  }
  // Se un intervento più oneroso non supera l’incremento semplice,
  // non serve riproporlo con le stesse condizioni o in un pacchetto.
  const seen = new Map();
  return options
    .sort((a, b) => b.delta - a.delta)
    .filter((v) => {
      const same = v.candidate.q;
      const key = [
        v.group,
        v.delta,
        JSON.stringify(same.vals),
        v.candidate.s.band,
      ].join("/");
      if (
        v.name.startsWith("Valuta insieme") &&
        options.some((x) => x !== v && x.delta >= v.delta)
      )
        return false;
      if (v.name.startsWith("Acquista l’arredo") && !same.vals.e) return false;
      if (seen.has(key)) {
        const first = seen.get(key);
        (first.equivalent ??= []).push({
          name: v.name,
          docs: v.docs,
          cost: v.cost,
        });
        return false;
      }
      seen.set(key, v);
      return true;
    });
}
