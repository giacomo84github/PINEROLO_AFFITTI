import test from "node:test";
import assert from "node:assert/strict";
import { strFromU8, unzipSync } from "fflate";
import {
  score,
  surfaces,
  round,
  D,
  types,
  example,
  scope,
} from "../src/model.js";
import { expenses } from "../src/finance.js";
import {
  fresh,
  normalize,
  simulate,
  alternatives,
  clauseImpact,
  certificateMode,
  migrate,
  contracts,
} from "../src/guide/decisions.js";
import {
  pendingEquipment,
  questionsFor,
  furnitureAnswer,
} from "../src/guide/equipment.js";
import { validate } from "../src/storage.js";
import { xlsx } from "../src/export.js";
const raw = (fields = {}, answers = {}) => ({
  ...fresh(),
  zone: 1,
  A: 52,
  Te: 10,
  ape: "C",
  sign: "2026-01-01",
  start: "2026-01-01",
  year: 2026,
  years: 3,
  rent: 1200,
  free: 1000,
  ...fields,
  answers: {
    ...fresh().answers,
    ...Object.fromEntries(
      ["resident", "substitute", "waiver"]
        .filter((k) => k in fields)
        .map((k) => [k, fields[k] ? "yes" : "no"]),
    ),
    ...answers,
  },
});
const run = (fields, answers) => simulate(normalize(raw(fields, answers)));
const rent = (fields, answers) => run(fields, answers).current;
const stated = (mode, fields = {}, answers = {}) =>
  rent(
    {
      resident: true,
      substitute: true,
      cert: ["one", "two"].includes(mode) ? mode : "none",
      ...fields,
    },
    { attestation: mode, ...answers },
  );

test("MF-01 · i dati superati restano nel backup senza condizionare il massimo e le imposte", () => {
  const old = raw(
    {
      resident: false,
      substitute: false,
      rates: { 2026: { lib: 3, con: 3, vuoto: 3 } },
      values: { "3+2": 2 },
      opts: { veranda: true, partial: true },
      contractArea: 500,
      Ve: 20,
      vacant: 6,
      arrears: 2,
      legal: 1,
      release: 90,
      discount: 20,
      cash: true,
    },
    {
      resident: "",
      substitute: "",
      reviewed: "yes",
      lockHouse: "yes",
      pctd: "1",
      note: "vecchia scelta",
      "plan3+2": "base",
    },
  );
  const before = JSON.stringify(old);
  const saved = migrate(validate(JSON.parse(before)));
  const clean = normalize(saved);
  const r = simulate(clean);
  assert.equal(JSON.stringify(saved), before);
  assert.equal(r.current.q.rent, 274.68);
  assert.equal(r.current.first.leased, 12);
  assert.equal(r.current.first.property.tax, 1542.24);
  assert.equal(r.a.conv, 54.5);
  assert.equal(r.a.mq, 65.4);
  for (const key of ["delta", "change", "tolerance"]) assert.ok(!(key in r.a));
  assert.ok(pendingEquipment(saved).length > 0);
});
test("MF-02 · gli arredi richiedono un solo esito, senza inserire spese e date fittizie", () => {
  const a = { furnishing: "full", kitchen: "yes" };
  for (const value of ["", "no", "yes"]) {
    const row = rent({}, { ...a, furnitureProof: value });
    assert.equal(row.q.vals.h, 10);
    assert.equal(row.q.vals.i, 0);
    assert.equal(row.q.vals.e, value === "yes" ? 5 : 0);
    assert.equal(row.plan.params.bought, "");
    assert.equal(row.plan.params.costE, "");
    assert.equal(row.actual.q.vals.e, 0);
  }
  assert.equal(
    rent({}, { furnishing: "none", furnitureProof: "yes" }).q.vals.e,
    0,
  );
  assert.equal(
    rent({}, { furnishing: "part", furnitureProof: "yes" }).q.vals.e,
    5,
  );
});
test("MF-03 · acquisti preesistenti, soglie storiche e risposta aggiornata", () => {
  const a = { purchase: "yes", furnishing: "full" };
  const v = raw({ costE: 5000, bought: "2021-01-01" }, a);
  assert.equal(furnitureAnswer(migrate(v)), "");
  assert.equal(furnitureAnswer({ ...v, documented: true }), "yes");
  assert.equal(furnitureAnswer({ ...v, bought: "2020-12-31" }), "no");
  assert.equal(furnitureAnswer({ ...v, costE: 4999.99 }), "no");
  assert.equal(
    furnitureAnswer({
      ...v,
      documented: true,
      answers: { ...a, furnitureProof: "" },
    }),
    "",
  );
  assert.equal(migrate(v).costE, 5000);
});
test("MF-04 · misure e risposte restano indipendenti, anche con giardino esclusivo", () => {
  const areas = { B: 15, Pc: 12, C: 5, So: 7, Sc: 20, Ve: 4 };
  const p = raw(areas);
  const qs = questionsFor(p)
    .flatMap(([, list]) => list)
    .map((q) => q[1])
    .join(" ");
  assert.doesNotMatch(
    qs,
    /Quale parcheggio|C’è una cantina|Quale spazio esterno|C’è un sottotetto/,
  );
  assert.match(qs, /uso del giardino/);
  assert.equal(score(normalize(p)).P, 0);
  const items = ["1a", "2", "3", "7b", "18"];
  const withFacts = normalize({ ...p, items });
  assert.equal(score(withFacts).P, 5);
  assert.deepEqual(surfaces(withFacts), surfaces(normalize(p)));
  assert.equal(surfaces(withFacts).parts.B, 12);
  for (const k of Object.keys(areas))
    for (const value of ["", "0", "12.34"]) {
      const changed = normalize({ ...p, items, [k]: value });
      assert.deepEqual(changed.items, items);
      assert.equal(score(changed).P, 5);
      assert.equal(score(normalize({ ...p, [k]: value })).P, 0);
    }
  const old = normalize(migrate({ ...p, items: ["7a"], cert: "two" }));
  assert.deepEqual(old.items, ["7a"]);
  assert.equal(score(old).P, 0.5);
});
test("MF-05 · risposte mancanti rilevate senza conferma cumulativa", () => {
  let p = raw(
    { Sc: 5, built: "2010-03-01" },
    { renovation: "no", reviewed: "yes" },
  );
  assert(pendingEquipment(p).length > 10);
  for (const [, qs] of questionsFor(p))
    for (const [id] of qs) p.answers["feature" + id] = "no";
  assert.deepEqual(pendingEquipment(p), []);
  p.answers.furnishing = "full";
  assert.equal(pendingEquipment(p).length, 2);
  p.answers.kitchen = "no";
  p.answers.furnitureProof = "no";
  assert.deepEqual(pendingEquipment(p), []);
  p.answers.feature2 = "";
  assert.equal(pendingEquipment(p).length, 1);
});
test("MF-06 · garanzie e recesso valgono al massimo il 5% su quattro durate", () => {
  const waive = { bond: "no", other: "no", exit: "yes" };
  for (const [deposit, bond, other, exit, total] of [
    ["", "no", "no", "", 0],
    [0, "", "no", "no", 0],
    [1, "no", "no", "yes", 2.5],
    [0, "yes", "no", "no", 0],
    [0, "no", "yes", "yes", 2.5],
    [0, "no", "no", "no", 2.5],
    [0, "no", "no", "yes", 5],
  ]) {
    const no = run({ deposit: 2 }, { ...waive, exit: "no" });
    const result = run({ deposit }, { bond, other, exit });
    for (let i = 0; i < 4; i++) {
      const c = clauseImpact(result.rows[i]);
      assert.equal(c.percent, total);
      assert.equal(c.month, round(D(result.rows[i].max).minus(no.rows[i].max)));
      assert.equal(c.year, round(D(c.month).times(12)));
    }
  }
  assert.deepEqual(clauseImpact(rent({ deposit: 0 }, waive)), {
    percent: 5,
    month: 13.08,
    year: 156.96,
  });
});
test("MF-07 · il massimo automatico consente la scelta di tutti i centesimi nell’intervallo", () => {
  const p = normalize(
    raw(
      { deposit: 0, items: ["1a", "2", "3", "4b"], built: "2024-01-01" },
      { bond: "no", other: "no", exit: "yes", furnishing: "kitchen" },
    ),
  );
  const base = simulate(p);
  for (const t of contracts) {
    const row = base.rows.find((v) => v.q.type === t);
    for (const x of [
      row.min,
      round(row.min + 0.01),
      round((row.min + row.max) / 2),
      round(row.max - 0.01),
      row.max,
    ]) {
      const chosen = simulate({ ...p, type: t, offers: { [t]: x } }).current;
      assert(!chosen.rejected && !chosen.invalid);
      assert.equal(chosen.q.rent, x);
      assert.equal(chosen.max, row.max);
    }
    const rejected = simulate({
      ...p,
      type: t,
      offers: { [t]: round(row.max + 0.01) },
    }).current;
    assert.equal(rejected.excess, 0.01);
    assert.equal(rejected.q.rent, row.max);
  }
});
test("MF-08 · suggerimenti positivi e compatibili, mai applicati automaticamente", () => {
  const p = normalize(
    raw({ deposit: 2 }, { lockF: "yes", lockG: "yes", lockHouse: "yes" }),
  );
  const before = JSON.stringify(p);
  const opts = alternatives(p, simulate(p).current);
  const seen = new Set();
  for (const x of opts) {
    assert(x.delta > 0 && x.docs && x.name);
    assert(!(x.candidate.q.vals.h && x.candidate.q.vals.i));
    const signature = JSON.stringify([
      x.group,
      x.delta,
      x.candidate.q.vals,
      x.candidate.s.band,
    ]);
    assert(!seen.has(signature));
    seen.add(signature);
  }
  assert.equal(JSON.stringify(p), before);
  assert(opts.some((o) => o.candidate.q.vals.g));
  assert(opts.some((o) => o.candidate.q.vals.f));
});
test("MF-09 · nessun intervento migliora un immobile già al massimo", () => {
  const p = normalize(
    raw(
      {
        items: ["1a", "2", "3", "4b", "5a", "8", "9", "10", "11", "12", "16"],
        deposit: 0,
        built: "2025-01-01",
        works: "2025-01-01",
        costC: 50000,
      },
      {
        furnishing: "full",
        furnitureProof: "yes",
        kitchen: "yes",
        bond: "no",
        other: "no",
        exit: "yes",
        renovation: "yes",
      },
    ),
  );
  for (const row of simulate(p).rows.slice(0, 4))
    assert.deepEqual(alternatives(p, row), []);
});
test("MF-10 · spese mensili, annuali e iniziali sulla quota, dall’anno di decorrenza", () => {
  for (const key of Object.keys(expenses)) assert.equal(fresh()[key], 0);
  const amounts = {
    condo: 25.5,
    insurance: 240,
    service: 70,
    certificate: 110,
    energy: 180,
    registration: 20,
    maintenance: 500,
    price: 200000,
    share: 50,
  };
  const r = run(amounts);
  for (const row of r.rows) {
    const a = row.first,
      init = row.q.type === "4+4" ? 385 : 440;
    assert.equal(a.recurring, 273);
    assert.equal(a.once, init);
    assert.equal(a.costs, 273 + init);
    assert.equal(row.costTotal, 819 + init);
    assert.equal(a.net, round(D(a.afterTaxes).minus(a.costs)));
    assert.equal(
      a.afterTaxes,
      round(D(a.gross).minus(a.ced.tax).minus(a.property.tax)),
    );
    assert(row.years.slice(1).every((y) => y.once === 0 && y.costs === 273));
    assert.equal(
      row.netTotal,
      round(D(row.grossTotal).minus(row.taxTotal).minus(row.costTotal)),
    );
  }
  assert.equal(rent({ ...amounts, price: 0 }).first.net, r.current.first.net);
  assert.equal(rent({ ...amounts, year: 2027 }).first.once, 0);
  assert.equal(rent({ ...amounts, start: "2027-01-01" }).years[1].once, 440);
  assert.equal(
    rent(amounts, { periodcondo: "year", periodinsurance: "month" }).first
      .recurring,
    1452.75,
  );
  assert.equal(rent(amounts, { attestation: "none" }).first.once, 385);
});
test("MF-11 · vecchie spese annuali conservate e pratica riapribile", () => {
  const v = raw({
    condo: 600,
    insurance: 240,
    certificate: 100,
    energy: 120,
    service: 60,
  });
  delete v.registration;
  delete v.answers.periodcondo;
  const saved = migrate(JSON.parse(JSON.stringify(v)));
  const row = simulate(normalize(saved)).current;
  assert.deepEqual(
    row.years.map((x) => x.costs),
    [1120, 840, 840],
  );
  assert.deepEqual(validate(saved), saved);
});
test("MF-12 · bilaterale prevista distinta dall’acquisita, beneficio comunale subordinato", () => {
  assert.equal(certificateMode(fresh()), "planned");
  const a = rent(
      { resident: false, substitute: false },
      { resident: "no", substitute: "no" },
    ),
    b = stated("planned"),
    c = stated("two");
  assert.equal(a.first.ced.pct, 10);
  assert.equal(a.first.property.tax, 1542.24);
  assert.equal(a.currentTax.property.tax, 2056.32);
  assert.equal(a.additional.year, 816.48);
  assert.equal(a.taxConfirmed, false);
  assert.equal(b.first.property.tax, 725.76);
  assert.equal(b.taxConfirmed, false);
  assert.equal(c.first.property.tax, 725.76);
  assert.equal(c.taxConfirmed, true);
  for (const fields of [{ resident: false }, { substitute: false }])
    assert.equal(stated("planned", fields).first.property.tax, 1542.24);
  assert.equal(
    stated("planned", { resFrom: "2026-07-01" }).first.property.tax,
    1134,
  );
});
test("MF-13 · perdite a pari canone, una firma con riserva e nessuna attestazione", () => {
  const data = { offers: { "3+2": 250 } };
  const b = stated("planned", data),
    s = stated("one", data),
    n = stated("none", data);
  assert.equal(b.first.ced.tax, 300);
  assert.equal(s.first.ced.tax, 300);
  assert.equal(s.first.property.tax, 1542.24);
  assert.deepEqual(s.loss, { ced: 0, imu: 816.48, year: 816.48, month: 68.04 });
  assert.deepEqual(s.risk, {
    ced: 330,
    imu: 514.08,
    year: 844.08,
    month: 70.34,
  });
  assert.equal(n.first.ced.pct, 21);
  assert.equal(n.first.property.tax, 2056.32);
  assert.deepEqual(n.loss, {
    ced: 330,
    imu: 1330.56,
    year: 1660.56,
    month: 138.38,
  });
  assert.equal(n.netTotal, round(D(n.first.net).mul(3)));
  assert.equal(stated("none", { type: "4+4" }).first.net, 7423.68);
});
test("MF-14 · con una sola firma sono escluse le voci riservate alla bilaterale", () => {
  const p = {
    reason: "Parenti",
    items: [
      "7a",
      "21",
      "22",
      "23",
      "1a",
      "2",
      "3",
      "4b",
      "5a",
      "8",
      "9",
      "10",
      "11",
    ],
    effDate: "2025-10-01",
    works: "2024-01-01",
    costC: 40000,
  };
  const a = { furnishing: "full", furnitureProof: "yes", renovation: "yes" };
  const b = stated("planned", p, a);
  assert(b.q.vals.c && b.q.vals.e && b.q.vals.j);
  for (const mode of ["one", "none"]) {
    const x = stated(mode, p, a);
    for (const k of ["7a", "21", "22", "23"]) assert(!x.plan.s.points[k]);
    assert(x.bilateral.ceiling === b.max && x.max < b.max);
    assert(!x.q.vals.c && !x.q.vals.e && !x.q.vals.j && !x.plan.params.reason);
  }
});
test("MF-15 · prospetti senza i parametri avanzati, rendite e importi riconciliati", () => {
  const p = normalize(
    raw({ condo: 10, certificate: 75, service: 15 }, { attestation: "none" }),
  );
  const result = simulate(p);
  const sheets = unzipSync(xlsx(p, result));
  const contents = Object.keys(sheets)
    .filter((name) => name.startsWith("xl/worksheets/"))
    .map((k) => strFromU8(sheets[k]))
    .join(" ");
  assert.doesNotMatch(
    contents,
    /Flusso VAN|>VAN<|>TIR<|Detrazione inquilino|Morosità|Alternative Q/,
  );
  assert.match(contents, /Netto dopo cedolare e IMU/);
  assert.match(contents, /Senza attestazione/);
  assert.match(contents, /Spese una tantum/);
  for (const t of types)
    assert(
      result.rows
        .find((row) => row.q.type === t)
        .years.every((y) => y.ced.pct === 21),
    );
});

test("MF-16 · le otto combinazioni delle tre eccezioni conservano il significato nei backup", () => {
  for (let mask = 0; mask < 8; mask++) {
    const flags = {
      company: !!(mask & 1),
      excluded: !!(mask & 2),
      tenantCompany: !!(mask & 4),
    };
    for (const source of [example, raw()]) {
      const practice = migrate(
        JSON.parse(JSON.stringify({ ...source, ...flags })),
      );
      for (const flag of Object.keys(flags))
        assert.equal(practice[flag], flags[flag]);
      const check = scope(normalize(practice));
      assert.equal(
        check.errors.includes("E-FUORI-AMBITO"),
        flags.company || flags.excluded,
      );
      assert.equal(
        check.warnings.includes("W-CEDOLARE-IMPRESA"),
        flags.tenantCompany,
      );
    }
  }
});

test("MF-17 · il confronto esportato affianca netto mensile e 4+4 senza importi di cassa", () => {
  const p = normalize(migrate(example));
  const result = simulate(p);
  assert.deepEqual(
    result.rows.map((row) => row.parity),
    [647.23, 658.77, 670.31, 681.85, null],
  );
  const files = unzipSync(xlsx(p, result));
  const all = Object.keys(files)
    .filter((name) => name.startsWith("xl/worksheets/"))
    .map((name) => strFromU8(files[name]))
    .join(" ");
  assert.doesNotMatch(
    all,
    /netto se i benefici|movimenti sul conto|netto di riferimento|cassa|Netto mensile equivalente/i,
  );
  assert.match(all, /adeguamenti ISTAT/);
  const rows = strFromU8(files["xl/worksheets/sheet2.xml"]).split("<row ");
  const idx = rows.findIndex((r) => r.includes(">Netto mensile<"));
  assert(idx > 0);
  assert.match(rows[idx], />425\.63</);
  assert.match(rows[idx + 1], /Mensile equivalente 4\+4/);
  assert.match(rows[idx + 1], />647\.23</);
});

test("MF-18 · requisiti ipotizzati solo nelle nuove pratiche e scelte fiscali conservate nei backup", () => {
  const keys = ["waiver", "resident", "substitute"];
  const initial = fresh();
  assert.equal(certificateMode(initial), "planned");
  assert.equal(initial.cert, "none");
  for (const k of keys) {
    assert.equal(initial[k], false);
    assert.equal(initial.answers[k], "assumed");
    assert.equal(normalize(initial)[k], true);
    assert.equal(initial[k], false);
  }
  for (const waiver of ["yes", "no", "", undefined])
    for (const resident of ["yes", "no", "", undefined])
      for (const substitute of ["yes", "no", "", undefined]) {
        const answers = { waiver, resident, substitute };
        const old = raw(
          Object.fromEntries(keys.map((k) => [k, answers[k] === "yes"])),
          answers,
        );
        const saved = JSON.parse(JSON.stringify(old));
        const restored = migrate(saved);
        assert.deepEqual(restored, saved);
        const result = simulate(normalize(restored));
        for (const type of contracts) {
          const row = result.rows.find((x) => x.q.type === type);
          assert.equal(
            row.first.property.tax,
            resident === "yes" && substitute === "yes" ? 725.76 : 1542.24,
          );
          assert.equal(row.taxConfirmed, false);
        }
        assert.equal(
          result.fiscalNote.includes("solo in caso di rinuncia"),
          waiver !== "yes",
        );
        assert.equal(result.rows.at(-1).first.net, 7423.68);
      }
});
test("MF-19 · stessi canoni e benefici separati nelle quattro durate", () => {
  const answers = { furnishing: "full", kitchen: "no", furnitureProof: "yes" };
  const offers = Object.fromEntries(contracts.map((t) => [t, "250"]));
  const result = run({ offers }, answers);
  assert.deepEqual(
    result.rows
      .slice(0, 4)
      .map((x) => [x.q.type, x.min, x.actual.ceiling, x.max]),
    [
      ["3+2", 98.1, 300.84, 313.92],
      ["4+2", 98.1, 308.36, 321.77],
      ["5+2", 98.1, 315.88, 329.62],
      ["6+2", 98.1, 323.4, 337.46],
    ],
  );
  for (const [fields, mode, expected] of [
    [{}, "planned", [300, 725.76, 1974.24, 425.16]],
    [{ resident: false }, "planned", [300, 1542.24, 1157.76, 339.04]],
    [{ substitute: false }, "two", [300, 1542.24, 1157.76, 339.04]],
    [{}, "one", [300, 1542.24, 1157.76, 339.04]],
    [{}, "none", [630, 2056.32, 313.68, 250]],
  ]) {
    const r = run(
      {
        ...fields,
        offers,
        cert: ["one", "two"].includes(mode) ? mode : "none",
      },
      { ...answers, attestation: mode },
    );
    for (const row of r.rows.slice(0, 4)) {
      const first = row.first;
      assert.deepEqual(
        [first.ced.tax, first.property.tax, first.net, row.parity],
        expected,
      );
      assert.equal(row.q.rent, 250);
    }
    const free = r.rows.at(-1);
    assert.deepEqual(
      [
        free.first.ced.tax,
        free.first.property.tax,
        free.first.net,
        free.parity,
      ],
      [2520, 2056.32, 7423.68, null],
    );
  }
});
