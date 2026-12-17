import Decimal from "decimal.js";
import {
  D,
  K,
  rate,
  inc,
  sum,
  round,
  types,
  quote,
  surfaces,
  score,
} from "./model.js";
import { dim, pad } from "./dates.js";

export const f24 = (x) => round(x, 0);
export const istat = () => 0; // regime esclusivo di cedolare secca
export function advances(previous, isa = false) {
  const a = K.acconti;
  const total = previous > a.esente ? previous : 0;
  const june =
    total < a.unica ? 0 : round(D(total).times(rate(isa ? a.isa : a.giugno)));
  return { june, nov: round(D(total).minus(june)), total };
}
export function cedolare(
  gross,
  rendita,
  occupied,
  lib,
  share = 100,
  exempt = 0,
) {
  const base = Decimal.max(
    D(gross).minus(exempt),
    D(rendita).times(K.rivalutazione).times(occupied).div(12),
  );
  const pct = K.cedolare[+lib];
  return {
    base: round(base),
    pct,
    tax: round(base.mul(rate(pct)).mul(rate(share))),
  };
}
// Ipotesi prudenziale: il primo periodo d’imposta è quello di decorrenza,
// anche quando la locazione inizia a metà anno (TUIR, art. 16, c. 1-ter).
export function youthPeriod(start) {
  const first = Number(start.slice(0, 4));
  return { first, last: first + K.detrazioni.anni - 1 };
}
export function deduction(p, lib, annual, count, ageYear = 0) {
  const k = K.detrazioni;
  const tier = +p.income <= k.limiti[0] ? 0 : +p.income <= k.limiti[1] ? 1 : 2;
  const youth =
    p.young &&
    +p.age + ageYear >= k.eta[0] &&
    +p.age + ageYear < k.eta[1] &&
    !tier &&
    ageYear >= 0 &&
    ageYear < k.anni;
  const amount = Decimal.max(
    k.base[+lib][tier],
    youth
      ? Decimal.min(
          k.max,
          Decimal.max(k.min, D(annual).times(rate(k.percentuale))),
        )
      : 0,
  );
  return round(
    amount
      .times(count)
      .div(12)
      .div(+p.tenants || 1),
  );
}
export function rates(p, y) {
  const all = { ...K.imu, ...p.rates };
  const latest = Math.max(
    ...Object.keys(all)
      .map(Number)
      .filter((n) => n <= y),
  );
  return {
    ...(all[latest] || K.imu[2025]),
    from: latest,
    warning: !K.imu[y] || p.rates[y] ? "W-DATI-SCADUTI" : null,
  };
}
// Suddivisione per mese di calendario. Lo sfitto previsto consuma i primi
// mesi coperti. Le frazioni di canone dei mesi spezzati seguono i giorni.
export function periods(p, y, lib) {
  let vacancy = Number(p.vacant);
  return Array.from({ length: 12 }, (_, i) => {
    const prefix = y + "-" + pad(i + 1) + "-",
      first = prefix + "01",
      n = dim(y, i + 1),
      last = prefix + n;
    const from = p.start > first ? p.start : first,
      to = p.end && p.end < last ? p.end : last;
    const length = (a, b) =>
      a > b ? 0 : Number(b.slice(-2)) - Number(a.slice(-2)) + 1;
    const days = length(from, to);
    const empty = days && vacancy > 0;
    if (empty) vacancy--;
    const occupied = !empty && days * 2 > n;
    const resDays = length(
      p.resFrom > from ? p.resFrom : from,
      p.resTo && p.resTo < to ? p.resTo : to,
    );
    const residence = occupied && p.resident && resDays * 2 > n;
    const reduced =
      !lib &&
      occupied &&
      (p.cert === "two" || (p.cert === "one" && p.opts.single));
    const local =
      reduced &&
      p.cert === "two" &&
      p.substitute &&
      (residence || p.opts.noResidence);
    return {
      first,
      last,
      occupied,
      residence,
      local,
      reduced,
      fraction: empty ? D(0) : D(days).div(n),
    };
  });
}
export function imu(
  p,
  y,
  lib,
  period = periods(p, y, lib),
  table = rates(p, y),
) {
  const seen = new Set();
  const factor = D(K.rivalutazione).times(K.moltiplicatore);
  const units = [{ category: p.category, rent: p.rent }, ...p.extras].map(
    (e, i) => {
      const extra = i > 0 && seen.has(e.category);
      seen.add(e.category);
      return { ...e, extra, base: D(e.rent).times(factor) };
    },
  );
  const months = period.map((m) => {
    const parts = units.map((u, i) => {
      const pct =
        m.local && !u.extra
          ? table.con
          : !m.occupied && p.empty && i === 0
            ? table.vuoto
            : table.lib;
      const reduction =
        m.reduced && (!i || (u.extra ? p.opts.extra : !p.opts.noAnnex))
          ? K.fattore
          : 1;
      const tax = u.base
        .times(rate(pct))
        .times(reduction)
        .times(rate(p.share))
        .div(12);
      return { pct, reduction, tax };
    });
    return { ...m, parts, total: sum(parts.map((v) => v.tax)) };
  });
  return {
    table,
    months,
    units: units.map((unit, i) => ({
      ...unit,
      base: round(unit.base),
      tax: round(sum(months.map((m) => m.parts[i].tax))),
    })),
    tax: round(sum(months.map((m) => m.total))),
  };
}
// Le pratiche delle vecchie versioni indicavano tutti gli importi in euro
// annui. Le frequenze ricorrenti rimangono annuali se non specificate.
export const expenses = {
  condo: [
    "Condominio a tuo carico",
    "La parte delle spese condominiali che non rimborsa l’inquilino.",
  ],
  insurance: [
    "Assicurazione",
    "Il premio della polizza sulla casa a carico del proprietario.",
  ],
  maintenance: [
    "Manutenzione straordinaria",
    "Lavori a tuo carico previsti all’inizio della locazione.",
  ],
  certificate: [
    "Attestazione",
    "Costo delle associazioni per il concordato. Escluso dal 4+4 e se non prevedi l’attestazione.",
  ],
  energy: [
    "Attestato energetico (APE)",
    "Compenso del tecnico se devi ottenere o rinnovare il certificato.",
  ],
  service: [
    "Assistenza",
    "Compenso per preparare il contratto. Escludi gli importi già indicati nelle altre voci.",
  ],
  registration: [
    "Registrazione",
    "Solo eventuale compenso per la pratica. Con cedolare secca non si pagano imposta di registro e bollo per la registrazione.",
  ],
};
export function expenseFrequency(p, key) {
  if (!["condo", "insurance"].includes(key)) return "once";
  return p.answers?.["period" + key] === "month" ? "month" : "year";
}
export function ownerCosts(p, lib, y) {
  const first = +p.start.slice(0, 4);
  let fixed = D(0),
    once = D(0);
  for (const key of Object.keys(expenses)) {
    if (key === "certificate" && (lib || p.answers?.attestation === "none"))
      continue;
    const how = expenseFrequency(p, key);
    if (how === "once") {
      if (y === first) once = once.add(p[key] || 0);
    } else fixed = fixed.add(D(p[key]).times(how === "month" ? 12 : 1));
  }
  const recurring = round(fixed.mul(rate(p.share)));
  const total = round(fixed.add(once).mul(rate(p.share)));
  return { recurring, once: round(D(total).minus(recurring)), total };
}
export function annual(p, type, rent, y = +p.year, weights) {
  const lib = type === "4+4",
    share = rate(p.share),
    period = periods(p, y, lib);
  const leased = sum(period.map((m) => m.fraction));
  const residentMonths = period.filter((m) => m.residence).length;
  const gross = round(
    sum(period.map((m, i) => m.fraction.mul(weights?.[i] ?? rent))),
  );
  const missed = Decimal.min(leased, p.arrears || 0);
  const exempt = Decimal.min(missed, p.legal || 0).mul(rent);
  const value = sum([p.rent, ...p.extras.map((e) => e.rent)]);
  const ced = cedolare(
    gross,
    value,
    leased,
    lib || !!p.ordinaryCedolare,
    p.share,
    exempt,
  );
  const property = imu(p, y, lib, period);
  const prior = imu(p, y, lib, period, rates(p, y - 1));
  const advance = round(D(prior.tax).div(2));
  const expensesForYear = ownerCosts(p, lib, y);
  const costs = expensesForYear.total;
  const ownerGross = round(D(gross).mul(share));
  const loss = round(Decimal.min(gross, missed.mul(rent)).mul(share));
  const net = round(
    D(ownerGross).minus(ced.tax).minus(property.tax).minus(costs),
  );
  const yieldOf = (x) =>
    +p.price && +p.share
      ? round(D(x).times(100).div(D(p.price).mul(share)))
      : null;
  return {
    y,
    leased: round(leased),
    gross: ownerGross,
    loss,
    net,
    received: round(D(net).minus(loss)),
    ced,
    property,
    costs,
    afterTaxes: round(D(ownerGross).minus(ced.tax).minus(property.tax)),
    recurring: expensesForYear.recurring,
    once: expensesForYear.once,
    advance,
    balance: round(D(property.tax).minus(advance)),
    deduction:
      p.income === ""
        ? null
        : deduction(
            p,
            lib,
            D(rent).times(12),
            residentMonths,
            y - Number(p.start.slice(0, 4)),
          ),
    grossYield: yieldOf(ownerGross),
    netYield: yieldOf(net),
  };
}
export function npv(flows, discount) {
  const ratio = inc(1, discount);
  return sum(flows.map((flow, i) => D(flow).div(ratio.pow(i + 1))));
}
export function irr(flows, purchase, sale) {
  if (!+purchase || !flows.length || sale === "") return null;
  const v = flows.slice();
  v[v.length - 1] = D(v.at(-1)).plus(sale);
  let lo = D(-99.99),
    hi = D(10000);
  if (npv(v, lo).lt(purchase) || npv(v, hi).gt(purchase)) return null;
  for (let i = 0; i < 42; i++) {
    const mid = lo.plus(hi).div(2);
    if (npv(v, mid).gt(purchase)) lo = mid;
    else hi = mid;
  }
  return round(lo);
}
// Proroga iniziale alle condizioni in corso, poi rinnovi taciti.
// A ogni scadenza piena si ponderano canone e sfitto da nuovo contratto.
export function projection(p, q) {
  const lib = q.type === "4+4",
    initial = +q.type[0],
    release = rate(p.release);
  const start = +p.start.slice(0, 4) * 12 + Number(p.start.slice(5, 7)) - 1;
  const first = start + initial * 12;
  const renewal = first + Number(q.type[2]) * 12;
  const cycle = 12 * (lib ? Number(p.renewYears) || 4 : 2);
  const result = [];
  let previous = 0,
    paid = 0;
  const firstYear = +p.year;
  const lastYear = firstYear + (+p.years || 1);
  const cap =
    p.opts.limitExtension && !lib
      ? (p.extensionCap ?? quote(p, "3+2").max)
      : null;
  for (
    let y = Math.min(firstYear, Number(p.start.slice(0, 4)));
    y < lastYear;
    y++
  ) {
    const weights = [];
    let gap = D(0);
    for (let m = 0; m < 12; m++) {
      const index = y * 12 + m;
      let current = D(q.rent);
      if (index >= first && cap != null) current = Decimal.min(current, cap);
      if (index >= renewal) {
        const n = 1 + Math.floor((index - renewal) / cycle);
        if (lib)
          current = current.times(inc(1, D(p.growth).times(release)).pow(n));
        else if (+p.newCaps[q.type])
          current = current.plus(
            D(p.newCaps[q.type])
              .minus(current)
              .mul(D(1).minus(D(1).minus(release).pow(n))),
          );
        if ((index - renewal) % cycle < +p.gap) gap = gap.plus(release);
      }
      weights.push(round(current));
    }
    // Per lo sfitto probabilistico si combinano i due scenari contigui,
    // mantenendo distinto il computo fiscale del mese intero.
    const at = (v) =>
      annual(
        { ...p, vacant: Math.min(12, +p.vacant + v) },
        q.type,
        q.rent,
        y,
        weights,
      );
    const row = at(gap.floor().toNumber());
    if (!gap.isInteger()) {
      const alt = at(gap.ceil().toNumber());
      for (const obj of ["ced", "property"])
        row[obj].tax = blend(row[obj].tax, alt[obj].tax, gap.mod(1));
      for (const key of ["gross", "loss", "net", "received", "leased"])
        row[key] = blend(row[key], alt[key], gap.mod(1));
    }
    const ac = advances(previous, p.isa);
    const balance = round(D(previous).minus(paid));
    const cash = round(
      D(row.received).plus(row.ced.tax).minus(balance).minus(ac.total),
    );
    if (y >= firstYear)
      result.push({
        ...row,
        cash,
        balanceCed: balance,
        ac,
        flow: p.cash ? cash : row.net,
      });
    paid = ac.total;
    previous = row.ced.tax;
  }
  return result;
}
function blend(a, b, weight) {
  return round(D(a).plus(D(b).minus(a).times(weight)));
}
export function compare(p, scenarios) {
  const a = surfaces(p),
    s = score(p, a.home);
  const errors = [];
  if (!+p.rent || p.extras.some((e) => !+e.rent)) errors.push("E-RENDITA");
  if (
    !+p.share ||
    +p.share > 100 ||
    (p.others.length &&
      !sum([p.share, ...p.others.map((e) => e.share)]).eq(100))
  )
    errors.push("E-QUOTE");
  if (
    +p.legal > +p.arrears ||
    +p.year < 2025 ||
    +p.year > 2100 ||
    +p.years < 1 ||
    +p.years > 40 ||
    +p.discount <= -100 ||
    +p.release > 100 ||
    +p.release < 0 ||
    (p.resFrom && p.resTo && p.resFrom > p.resTo)
  )
    errors.push("E-DATI");
  const rows = types.map((type) => {
    const q = scenarios?.[type]?.q || quote(p, type, a, s);
    if (
      q.errors.length ||
      errors.length ||
      q.warnings.includes("W-RIPARTIRE") ||
      (q.verdict && q.verdict !== "CONFORME")
    )
      return { q };
    const years = projection(scenarios?.[type]?.taxInput || p, q),
      flows = years.map((row) => row.flow);
    return {
      q,
      years,
      first: years[0],
      total: round(sum(flows)),
      van: round(npv(flows, p.discount)),
      tir: irr(
        flows,
        D(p.purchase).mul(rate(p.share)),
        p.sale === "" ? "" : D(p.sale).mul(rate(p.share)),
      ),
    };
  });
  const free = rows.at(-1).first;
  if (free && free.leased === 12 && !p.cash)
    for (const r of rows.slice(0, 4)) {
      if (r.first)
        r.parity = round(
          D(r.first.net)
            .plus(free.property.tax)
            .plus(free.costs)
            .div(rate(p.share))
            .div(12)
            .div(D(1).minus(rate(K.cedolare[1]))),
        );
    }
  return { a, s, rows, errors, current: rows.find((r) => r.q.type === p.type) };
}
