import test from "node:test";
import assert from "node:assert/strict";
import {
  blank,
  example,
  quote,
  round,
  D,
  surfaces,
  score,
  K,
  energy,
} from "../src/model.js";
import { validate } from "../src/storage.js";
import { draft } from "../src/report.js";
import {
  fresh,
  migrate,
  normalize,
  simulate,
  contracts,
  free,
  alternatives,
  eligibility,
  candidates,
  best,
} from "../src/guide/decisions.js";
import { lookup, photonResults } from "../src/guide/address.js";

const form = (data = {}, answers = {}, advanced = false) =>
  normalize(
    {
      ...fresh(),
      year: 2026,
      zone: 1,
      A: 52,
      sign: "2026-01-01",
      start: "2026-01-01",
      ...data,
      answers,
    },
    advanced,
  );
const row = (data, answers, advanced) =>
  simulate(form(data, answers, advanced)).current;
const clauses = { bond: "no", other: "no", exit: "yes" };
const points = "1a 2 4b 5a 6a 8 9 10 11".split(" ");
test("F06-01 · da vuoto nessuna assenza presunta, nessuna zona e nessuna bozza", () => {
  const raw = fresh();
  const r = simulate(normalize(raw));
  assert.deepEqual(
    [raw.deposit, raw.ape, raw.zone, raw.sign, raw.start],
    ["", "", null, "", ""],
  );
  assert.ok(r.rows.every((x) => !x.first && !x.peak));
  assert.deepEqual(draft(raw, r), []);
  assert.deepEqual(migrate(raw), raw);
});
test("F06-02 · Cravero, solo dati del proprietario, scenari separati per durata e fascia", () => {
  const p = normalize({
    ...fresh(),
    address: "Via Enrico Cravero, Pinerolo",
    zone: 1,
    A: 52,
    Te: 10,
    ape: "C",
    free: 1000,
    offers: Object.fromEntries(contracts.map((t) => [t, 800])),
  });
  const r = simulate(p);
  assert.deepEqual([r.a.conv, r.a.lift, r.a.mq], [54.5, 20, 65.4]);
  assert.equal(r.s.P, 0);
  assert.deepEqual(
    r.rows.map((x) => x.q.rent),
    [274.68, 281.55, 288.41, 295.28, 1000],
  );
  assert.deepEqual(
    r.rows.slice(0, 4).map((x) => x.excess),
    [525.32, 518.45, 511.59, 504.72],
  );
  assert.deepEqual(
    [3, 2, 1].map((band) => best(p, "3+2", { band }).ceiling),
    [274.68, 309.02, 343.35],
  );
  assert.ok(r.rows.every((x) => !x.first));
  assert.ok(
    r.rows
      .slice(0, 4)
      .every(
        (x) => x.rejected && x.q.delta === 5 && !x.q.vals.h && !x.q.vals.i,
      ),
  );
});
test("F06-03 · diagnosi aritmetica della vecchia schermata, risultato incompatibile escluso", () => {
  // Parametri inversi che riproducono le cifre, non caratteristiche attribuite alla casa.
  const type = "4+2";
  const p = {
    ...blank,
    type,
    zone: 1,
    A: 52,
    Te: 10,
    ape: "C",
    h: 10,
    i: 5,
    f: 2.5,
    g: 2.5,
    j: 10,
    values: { [type]: 5 },
    offers: { [type]: 800 },
  };
  const q = quote(p, type, undefined, { band: 1, errors: [], j: false });
  assert.ok(q.errors.includes("E-ARR-HI"));
  assert.deepEqual(
    [q.base, q.delta, q.calc, q.top, q.max, q.excess],
    [327, 30, 425.1, 5.1, 433.6, 366.4],
  );
  const old = migrate(p);
  assert.equal(old.answers.furnishing, "conflict");
  const current = simulate(normalize(old)).current;
  assert.ok(
    current.peak && current.rejected && !current.q.vals.h && !current.q.vals.i,
  );
});
test("F06-04 · riduzione del minimo esclusa senza motivo e conferma separata", () => {
  const a = row({ reduction: 10 }),
    b = row({ reason: "Parenti", reduction: 0 });
  assert.equal(a.min, 93.6);
  assert.equal(b.min, 84.24);
  assert.equal(a.max, b.max);
  assert.equal(b.actual.q.min, 93.6);
  assert.equal(
    row({ reason: "Parenti" }, { pctMin: "4", note: "Accordo motivato" }, true)
      .min,
    84.24,
  );
});
test("F06-05 · APE ignoto, assente, C, costruzione alternativa e penalità inderogabile", () => {
  for (const [ape, rate] of Object.entries({ ...K.energia, "": 0 })) {
    assert.equal(energy(form({ ape })), rate);
    assert.equal(row({ ape }).q.vals.d, rate);
  }
  assert.equal(row({ ape: "C", study: true }).q.delta, 5);
  assert.equal(row({ ape: "C", built: "2023-02-01" }).q.delta, 20);
  assert.equal(
    row({ ape: "G", built: "2023-02-01", opts: { noMinus: true } }, {}, true).q
      .delta,
    15,
  );
  assert.equal(row({ study: true, ape: "E", future: "A4" }).q.delta, 6);
});
test("F06-06 · garanzie e recesso richiedono scelte esplicite", () => {
  for (const [deposit, bond, other, expected] of [
    ["", "no", "no", 0],
    ["0", "", "no", 0],
    [0, "yes", "no", 0],
    [0, "no", "yes", 0],
    [1, "no", "no", 0],
    [0, "no", "no", 2.5],
  ]) {
    const c = row({ deposit }, { bond, other });
    assert.equal(c.q.vals.f, expected);
    assert.equal(c.q.vals.g, 0);
  }
  assert.equal(row({ deposit: 0 }, clauses).q.delta, 5);
});
test("F06-07 · il decimo elemento e il punteggio attivano automaticamente le dotazioni superiori", () => {
  const p = form(
    { items: points.filter((x) => !["1a", "5a"].includes(x)).concat("5b") },
    { services: "1" },
  );
  assert.equal(score(p).j, false);
  const a = row(
    { items: ["1a", "2", "4b", "5b", "6a", "8", "9", "10", "11"] },
    { services: "1" },
  );
  assert.deepEqual(
    [a.plan.s.N, a.plan.s.P, a.q.vals.j, a.actual.q.vals.j],
    [10, 8.5, 10, 0],
  );
  assert.equal(
    row({ items: points, cert: "two", documented: true }).actual.q.vals.j,
    10,
  );
});
test("F06-08 · cucina, acquisti e arredamento ricalcolano punti e fascia per ogni combinazione", () => {
  const p = form(
    {
      items: points,
      deposit: 0,
      ape: "A",
      built: "2023-01-01",
      bought: "2025-01-01",
      costE: 6000,
    },
    { ...clauses, furnishing: "full", kitchen: "yes", furnitureProof: "yes" },
  );
  for (const t of contracts) {
    const all = candidates(p, t, { all: true });
    assert.ok(all.length > 50);
    for (const { q, s } of all) {
      assert.ok(
        !q.errors.length && !(q.vals.h && q.vals.i) && !(q.vals.b && q.vals.d),
      );
      assert.ok(!(s.points[17] && (q.vals.h || q.vals.i || q.vals.e)));
      assert.ok(!q.vals.j || s.j);
    }
    assert.equal(best(p, t).ceiling, Math.max(...all.map((x) => x.ceiling)));
  }
  const kitchen = row(
    { items: ["1a", "2", "3", "4b"] },
    { furnishing: "kitchen" },
  );
  assert.equal(kitchen.q.vals.i, 0);
  assert.equal(kitchen.plan.s.band, 2);
  assert.equal(kitchen.plan.s.points["17"], 1);
  assert.equal(kitchen.min, 98.28);
});
test("F06-09 · nessun aumento per acquisto non documentabile o campo nascosto", () => {
  const data = { costE: 5000, bought: "2024-01-01", documented: true };
  for (const furnishing of ["", "conflict", "none"])
    assert.equal(row(data, { furnishing, purchase: "yes" }).q.vals.e, 0);
  const a = { furnishing: "part", purchase: "yes" };
  assert.equal(row(data, a).q.vals.e, 5);
  assert.equal(row({ ...data, costE: 4999.99 }, a).q.vals.e, 0);
  assert.equal(row({ ...data, bought: "2020-12-31" }, a).q.vals.e, 0);
});
test("F06-10 · la soglia stretta dei 24 canoni viene calcolata per ciascuna durata", () => {
  const p = form({ works: "2022-01-01", costC: 5990.4 }, { renovation: "yes" });
  for (const t of contracts) {
    const c = best(p, t);
    assert.equal(c.q.base, 249.59);
    assert.equal(c.q.vals.c, 10);
    assert.ok(24 * c.q.base < p.costC);
  }
  assert.equal(
    row({ works: "2020-01-01", costC: 2200 }, { renovation: "yes" }).q.vals.c,
    0,
  );
  assert.equal(
    row({ works: "2022-01-01", costC: 6000 }, { renovation: "no" }).q.vals.c,
    0,
  );
});
test("F06-11 · vecchie percentuali e valori per metro non condizionano le stime", () => {
  const property = { built: "2021-08-01", values: { "3+2": 3 } };
  const answer = { pctb: "8", note: "Stima concordata" };
  assert.equal(row(property, answer).q.delta, 20);
  assert.equal(row(property, { ...answer, note: "" }, true).q.delta, 20);
  assert.equal(row(property, answer, true).q.delta, 20);
  assert.equal(row(property, answer, true).q.base, 249.6);
  assert.equal(row(property, answer).q.base, 249.6);
});
test("F06-12 · verifica, ripartizione su combinazione compatibile e sostituzione del canone", () => {
  const a = (amount) => row({ built: "2022-12-01", offers: { "3+2": amount } });
  assert.equal(a("300").excess, 0.48);
  assert.equal(a(300).q.rent, 299.52);
  assert.equal(a(80).rejected, true);
  assert.equal(a(100).q.vals.b, 0);
  assert.equal(a(100).q.rent, 100);
  assert.equal(a(150).q.base, 125);
  assert.equal(a(150).q.rent, 150);
  assert.equal(a("").q.rent, 299.52);
  assert.equal(
    row({ ape: "C", offers: { "3+2": "250" } }, { "plan3+2": "base" }).excess,
    0,
  );
});
test("F06-13 · nessuna agevolazione acquisita in mancanza di attestazione, residenza o dichiarazione", () => {
  const d = { rent: 1200, resident: false, substitute: false };
  const a = row(d),
    b = row({ ...d, cert: "two" }),
    c = row({ ...d, cert: "two", resident: true, substitute: true });
  assert.deepEqual(
    [
      a.currentTax.ced.pct,
      a.currentTax.property.tax,
      a.first.ced.pct,
      a.first.property.tax,
    ],
    [21, 2056.32, 10, 1542.24],
  );
  assert.equal(b.currentTax.property.tax, 1542.24);
  assert.equal(c.currentTax.property.tax, 725.76);
  assert.equal(c.saving, 0);
  assert.ok(a.saving > b.saving && b.saving === 0);
  assert.equal(a.target.property.tax, 725.76);
  assert.equal(b.additional.year, 816.48);
  assert.equal(
    row({ ...d, items: points, cert: "two", resident: true, substitute: true })
      .taxConfirmed,
    false,
  );
});
test("F06-14 · reddito di competenza e cassa del 4+4 sono riconciliati su due esercizi", () => {
  const a = row({ zone: null, type: free, free: 1000, rent: 1200 });
  assert.deepEqual(
    [a.first.ced.tax, a.first.property.tax, a.first.net, a.first.cash],
    [2520, 2056.32, 7423.68, 9943.68],
  );
  assert.equal(a.first.ac.total, 0);
  assert.equal(a.years[1].balanceCed, 2520);
  assert.equal(a.years[1].ac.total, 2520);
  assert.equal(a.years[1].cash, 4903.68);
  assert.equal(a.netTotal, 37118.4);
  assert.ok(a.years.every((x) => x.gross === 12000));
});
test("F06-15 · soglia dei 41 m² e uso della veranda dichiarato nelle dotazioni", () => {
  const p = form({ A: 41, Te: 1 });
  const price = (p) => best(p, "3+2").ceiling;
  const delta = round(D(price(p)).minus(price({ ...p, Te: "" })));
  assert.equal(delta, -6.96);
  assert.equal(round(D(delta).times(12)), -83.52);
  const items = ["1a", "2", "3", "4b"];
  const v = form({ Ve: 10, items });
  const withAnswer = form({ Ve: 10, items: [...items, "18"] });
  assert.equal(surfaces(v).parts.Ve, 0);
  assert.deepEqual(surfaces(v), surfaces(withAnswer));
  assert.equal(score(withAnswer).P - score(v).P, 1);
  assert.equal(round(D(price(withAnswer)).minus(price(v))), 31.2);
  const a = form({ Pc: 10 }, {}, true);
  assert.equal(surfaces({ ...a, opts: { parking: true } }).parts.Pc, 8);
});
test("F06-16 · ottimizzatore indipendente dalle scelte bloccate e dai dati salvati", () => {
  const p = form({ deposit: 2, rent: 500 }, { lockF: "yes", lockHouse: "yes" });
  const original = JSON.stringify(p);
  const list = alternatives(p, simulate(p).current);
  assert.ok(
    list.some(
      (v) =>
        v.net > 0 &&
        v.delta > 0 &&
        v.candidate.q.vals.g &&
        !v.candidate.q.vals.f,
    ),
  );
  assert.ok(list.some((v) => v.candidate.q.vals.f));
  assert.equal(original, JSON.stringify(p));
  const locked = { ...p, answers: { ...p.answers, lockG: "yes" } };
  assert.deepEqual(
    alternatives(locked, simulate(locked).current).map((v) => v.name),
    list.map((v) => v.name),
  );
});
test("F06-17 · migrazione idempotente, risposte ed elementi precedenti preservati", () => {
  const legacy = { ...example, done: { "0-1": true }, offers: { "6+2": 450 } };
  const p = migrate(legacy);
  assert.deepEqual(migrate(p), p);
  assert.deepEqual(p.done, legacy.done);
  assert.deepEqual(p.offers, legacy.offers);
  assert.equal(simulate(normalize(p)).current.q.rent, 506.52);
  const ambiguous = migrate(blank);
  assert.equal(ambiguous.ape, "");
  assert.equal(ambiguous.deposit, "");
  assert.equal(eligibility(normalize(ambiguous)).f, false);
  assert.throws(() => validate({ ...p, answers: { pctb: "123" } }));
  assert.throws(() => validate({ ...p, answers: { other: [] } }));
});
test("F06-18 · stradario e geocodifica non producono una zona", () => {
  const street = lookup("Via Enrico Cravero, Pinerolo")[0];
  assert.ok(street.point.level.includes("via") && !("zone" in street.point));
  const [office] = lookup("piazza vittorio veneto 1");
  assert.ok(office.found && office.point.level === "Edificio");
  assert.equal(lookup("Via Cravero 99999")[0].found, false);
  const hit = {
    geometry: { coordinates: [7.33, 44.88] },
    properties: { street: "Via Roma", city: "Pinerolo", housenumber: "2" },
  };
  assert.equal(
    photonResults({
      features: [
        hit,
        { ...hit, properties: { name: "Altra città", city: "Torino" } },
        {},
      ],
    }).length,
    1,
  );
});
test("F06-19 · decorrenza opzionale, prova degli interventi e dei servizi dipendenti", () => {
  const data = { sign: "", start: "", items: ["22"] };
  const a = row(data, { services: "3" });
  assert.equal(a.plan.s.points["15"], 0.5);
  assert.equal(a.actual.s.points["22"], undefined);
  assert.equal(a.plan.s.P, 3);
  assert.equal(row(data, { services: "0" }).plan.s.P, 1);
  assert.equal(
    row({ ...data, cert: "two", interventions: true }).actual.s.points["22"],
    1,
  );
});
test("F06-20 · confronto su orizzonte comune e parità col libero", () => {
  const p = form({
    free: 1000,
    share: 70,
    rent: 700,
    years: 8,
    condo: 480,
    certificate: 80,
  });
  const r = simulate(p);
  for (const x of r.rows) {
    assert.equal(x.years.length, 8);
    if (x.parity !== null) {
      const equivalent = simulate({ ...p, free: x.parity }).rows.at(-1);
      assert.ok(Math.abs(equivalent.first.net - x.first.net) <= 0.05);
    }
  }
});
test("F06-21 · senza rendita si calcolano canoni e cedolare provvisoria, resta aperto il netto", () => {
  const a = row({ zone: null, type: free, free: 1000 });
  assert.equal(a.first, undefined);
  assert.deepEqual([a.beforeImu.gross, a.beforeImu.ced.tax], [12000, 2520]);
});
test("F06-22 · scenari di intervento completi, documentati e distinti dalla pratica", () => {
  const p = form({ rent: 1200, ape: "G", deposit: 2 }, { lockF: "yes" });
  const r = simulate(p);
  const list = alternatives(p, r.current);
  assert.ok(list.some((x) => x.cost.includes("5.000,00")));
  assert.ok(list.some((x) => x.cost.includes("superiore a")));
  for (const x of list) {
    assert.ok(x.delta > 0 && x.net > 0 && x.docs && x.cost);
    assert.ok(!x.candidate.q.errors.length);
    assert.ok(!(x.candidate.q.vals.h && x.candidate.q.vals.i));
  }
  assert.equal(p.ape, "G");
  assert.equal(r.current.q.delta, -5);
});
test("F06-23 · confronto fra massimo selezionato e ricerca esaustiva delle opzioni", () => {
  let seed = 414;
  const next = (n) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed % n;
  };
  for (let i = 0; i < 80; i++) {
    const p = form(
      {
        A: 25 + next(90),
        zone: 1 + next(3),
        ape: ["", "A4", "C", "D", "G"][next(5)],
        built: next(3) ? "2023-01-01" : "",
        works: "2021-01-01",
        costC: 2000 + next(20000),
        bought: "2025-01-01",
        costE: next(9200),
        deposit: next(3),
        items: points.slice(0, next(10)),
      },
      {
        ...clauses,
        services: String(next(5)),
        furnishing: ["full", "kitchen", "none", "part"][next(4)],
        renovation: "yes",
        furnitureProof: next(2) ? "yes" : "no",
        kitchen: "yes",
      },
    );
    const type = contracts[i % 4];
    const all = candidates(p, type, { all: true });
    const selected = best(p, type);
    assert.equal(selected.ceiling, Math.max(...all.map((x) => x.ceiling)));
    assert.equal(
      simulate({ ...p, type }).current.min,
      Math.min(...all.map((x) => x.minFixed)),
    );
  }
});
test("F06-24 · servizio dipendente senza prerequisiti in vecchio file, niente punti e avviso", () => {
  const p = migrate({ ...blank, items: ["14"], baths: 1 });
  assert.equal(p.answers.reviewBathrooms, "yes");
  assert.equal(score(normalize(p)).P, 0);
});
