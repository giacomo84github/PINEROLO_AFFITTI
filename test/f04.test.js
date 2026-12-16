import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { unzipSync, strFromU8 } from "fflate";
import { blank, example, quote, score, types } from "../src/model.js";
import { annual, compare, imu, youthPeriod } from "../src/finance.js";
import { calendar, endOfTerm, holiday } from "../src/dates.js";
import { locate } from "../src/geo.js";
import { draft, vacancyNote, youthNote } from "../src/report.js";
import { xlsx, pdfValue } from "../src/export.js";
import { validate } from "../src/storage.js";
import catalog from "../src/data/fonti.json" with { type: "json" };
const read = (path) => readFileSync(path, "utf8");
const geo = JSON.parse(read("public/zone.geojson"));
const workflow = read(".github/workflows/pages.yml");

test("A-01 · senza scelta esplicita niente intervallo, canone, rendita netta o bozza concordati", () => {
  assert.equal(blank.zone, null);
  for (const zone of [0, "", null, undefined, 4]) {
    const p = {
      ...example,
      zone,
      offers: { "3+2": 400 },
      values: { "3+2": 4 },
    };
    const r = compare(p);
    for (const { q, first } of r.rows.slice(0, 4)) {
      assert.ok(q.errors.includes("E-ZONA"));
      for (const field of [
        "low",
        "top",
        "min",
        "max",
        "calc",
        "rent",
        "annual",
      ])
        assert.equal(q[field], undefined);
      assert.equal(first, undefined);
    }
    assert.equal(r.rows.at(-1).first.ced.pct, 21);
    assert.deepEqual(draft(p, r), []);
  }
  assert.equal(quote({ ...example, zone: 3 }).rent, 405.22);
});

test("A-02 · i nove punti indipendenti di Opus localizzano solo il segnaposto", () => {
  const points = read("test/punti_nominatim.tsv").trim().split("\n");
  assert.equal(points.length, 9);
  for (const line of points) {
    const [label, lat, lon] = line.split("\t");
    const pos = locate(geo, [+lon, +lat]);
    assert.deepEqual(Object.keys(pos).sort(), ["onMap", "x", "y"]);
    assert.ok(pos.onMap, label);
    assert.equal(
      quote({ ...example, zone: 0, lat, lon }).rent,
      undefined,
      label,
    );
    for (const zone of [1, 2, 3])
      assert.equal(
        quote({ ...example, zone, lat, lon }).rent,
        quote({ ...example, zone }).rent,
        label,
      );
  }
  assert.equal(locate(geo, [7.68, 45.07]).onMap, false);
});

test("A-03 · la verifica della PR usa la versione Node documentata", () => {
  assert.match(workflow, /node-version: 24\b/);
  assert.match(read("README.md"), /Node\.js 24/);
});

test("A-04 · l’accordo dal 2025 si applica al tipo richiesto nel confronto", () => {
  for (const type of types) {
    const p = validate({
      ...example,
      type,
      sign: "2024-12-31",
      start: "2024-12-31",
      year: 2025,
    });
    const rows = compare(p).rows;
    assert.deepEqual(rows.at(-1).q.errors, []);
    assert.equal(rows.at(-1).first.ced.pct, 21);
    assert.equal(rows.at(-1).first.gross, 7800);
    for (const row of rows.slice(0, 4)) {
      assert.deepEqual(row.q.errors, ["E-FUORI-AMBITO"]);
      assert.equal(row.years, undefined);
    }
    assert.ok(
      quote({ ...p, company: true }, "4+4").errors.includes("E-FUORI-AMBITO"),
    );
    assert.deepEqual(
      quote({ ...p, sign: "2025-01-01", start: "2025-01-01" }, "3+2").errors,
      [],
    );
    assert.throws(() => validate({ ...p, year: 2024 }));
  }
});

test("A-05 · fine annualità, proroghe e disdetta del 29 febbraio", () => {
  const start = "2028-02-29",
    p = { ...example, start, sign: start, year: 2028 };
  const events = Object.fromEntries(calendar(p, "3+2").map((e) => [e.id, e]));
  assert.equal(events.cost2028.date, "2029-02-28");
  assert.equal(events.expiry1.date, "2031-02-28");
  assert.equal(events.cancel1.date, "2030-08-28");
  assert.equal(events.extend1.raw, "2031-03-30");
  assert.equal(events.extend1.date, "2031-03-31");
  assert.equal(events.expiry2.date, "2033-02-28");
  for (const type of types) {
    const exp = calendar(p, type).find((e) => e.id === "expiry1");
    assert.equal(exp.date, 2028 + Number(type[0]) + "-02-28");
  }
  assert.equal(endOfTerm("2025-03-01", 3), "2028-02-29");
  assert.equal(endOfTerm("2028-02-28", 4), "2032-02-27");
  assert.equal(endOfTerm("2026-01-31", 3), "2029-01-30");
  assert.equal(holiday("2027-10-04"), true);
  assert.equal(holiday("2024-10-04"), false);
});

test("A-06 · l’Allegato 1 richiede 13 prima di 14 ed entrambi prima di 15, anche dopo importazione", () => {
  for (const [items, baths, P, N, invalid] of [
    [[], 2, 0, 0, true],
    [["14"], 0, 0, 0, true],
    [["14"], 2, 0, 0, true],
    [["13"], 2, 0.5, 1, true],
    [["13"], 0, 0.5, 1, false],
    [["13", "14"], 0, 1.5, 2, false],
    [["14", "13"], 2, 2.5, 3, false],
  ]) {
    const p = validate({ ...example, items, baths, j: 0 });
    const s = score(p);
    assert.deepEqual(
      [s.P, s.N, s.errors.includes("E-SERVIZI")],
      [P, N, invalid],
    );
    assert.equal(quote(p).errors.includes("E-SERVIZI"), invalid);
    if (invalid) assert.deepEqual(draft(p, compare(p)), []);
  }
  assert.throws(() => validate({ ...example, items: ["15"] }));
  assert.throws(() => validate({ ...example, baths: 1.5 }));
});

test("A-07 · il manifest mantiene le icone standard e ha un PNG adattivo 512", () => {
  const { icons } = JSON.parse(read("public/manifest.webmanifest"));
  assert.deepEqual(
    icons.filter((i) => !i.purpose).map((i) => i.sizes),
    ["192x192", "512x512"],
  );
  const icon = icons.find((i) => i.purpose === "maskable");
  assert.equal(icon.sizes, "512x512");
  const png = readFileSync("public/" + icon.src);
  assert.deepEqual(
    [png.readUInt32BE(16), png.readUInt32BE(20), png[25]],
    [512, 512, 2],
  );
});

test("A-09 · 77 riferimenti HTTPS istituzionali e 13 collegamenti ai PDF operativi", () => {
  assert.equal(catalog.length, 77);
  for (const { fonte, url, origine, note } of catalog) {
    const { hostname, protocol } = new URL(url);
    assert.equal(protocol, "https:");
    assert.ok(
      [
        "www.comune.pinerolo.to.it",
        "www.normattiva.it",
        "www.gazzettaufficiale.it",
        "www.agenziaentrate.gov.it",
        "www.finanze.gov.it",
        "www1.finanze.gov.it",
      ].includes(hostname),
      url,
    );
    assert.doesNotMatch(url, /[\s()]/);
    if (fonte.endsWith(".txt"))
      assert.ok(read(fonte).startsWith("FONTE: " + (origine || url)));
    if (origine) assert.match(note, /G674/);
    if (fonte.endsWith(".xml"))
      assert.ok(read(fonte).includes(url.split("?")[1]));
  }
  for (const prefix of [
    "All03",
    "All08",
    "All10",
    "All11",
    "AE_RLI_Mod",
    "AE_RLI_Ist",
    "IMU_Contratti",
    "IMU_Comunicazione",
    "Lista_",
    "00_Accordo",
    "MEF_Prospetto",
    "All00",
    "All01",
  ]) {
    const matches = catalog.filter((c) =>
      c.fonte.split("/").at(-1).startsWith(prefix),
    );
    assert.equal(matches.length, 1, prefix);
    assert.equal(
      readFileSync(matches[0].fonte).toString("ascii", 0, 4),
      "%PDF",
    );
  }
});

test("A-10 · importi, aliquote e dati non monetari separati nei due formati", () => {
  for (const [value, text] of [
    [0, "0,00 €"],
    [650, "650,00 €"],
    [201, "201,00 €"],
    [5107.54, "5.107,54 €"],
    [-10, "-10,00 €"],
  ])
    assert.equal(pdfValue({ value, format: "money" }), text);
  assert.equal(pdfValue({ value: 4.05, format: "percent" }), "4,05%");
  assert.equal(pdfValue(2026), 2026);
  const files = unzipSync(xlsx(example, compare(example)));
  const xml = (name) => strFromU8(files["xl/" + name + ".xml"]);
  assert.match(xml("styles"), /#,##0.00 &quot;€&quot;/);
  assert.match(xml("styles"), /0.00%/);
  assert.match(xml("worksheets/sheet2"), /<c s="1"><v>5107.54</);
  assert.match(xml("worksheets/sheet2"), /<c s="2"><v>0.0405</);
  assert.match(xml("worksheets/sheet4"), /<c s="1"><v>506.52</);
  assert.match(
    xml("worksheets/sheet5"),
    /<c><v>2026<\/v><\/c><c><v>12<\/v><\/c><c s="1"><v>6078.24</,
  );
  assert.match(xml("worksheets/sheet1"), /IRPEF/);
});

test("A-11 · ipotesi dichiarata dei quattro periodi, primo anno parziale ed età", () => {
  const p = { ...example, start: "2026-07-01", young: true, age: 22 };
  const calc = (y, extra = {}) =>
    annual({ ...p, ...extra }, "3+2", 500, y).deduction;
  assert.deepEqual(youthPeriod(p.start), { first: 2026, last: 2029 });
  assert.deepEqual(
    [2026, 2027, 2028, 2029, 2030].map((y) => calc(y)),
    [600, 1200, 1200, 1200, 495.8],
  );
  assert.equal(calc(2027, { age: 30 }), 495.8);
  assert.equal(calc(2027, { resident: false }), 0);
  assert.match(youthNote, /quattro periodi/);
});

test("A-13 · il deploy Pages resta limitato a main e la base è relativa", async () => {
  assert.match(
    workflow,
    /if: github.ref == 'refs\/heads\/main' && github.event_name != 'pull_request'/,
  );
  assert.match(workflow, /needs: verifica/);
  assert.equal((await import("../vite.config.js")).default.base, "./");
});

test("A-14 · sfitto con IMU, avvertenza sul reddito fondiario e sola cedolare", () => {
  for (const type of types) {
    const a = annual({ ...example, vacant: 12, empty: true }, type, 600);
    assert.equal(a.ced.pct, type === "4+4" ? 21 : 10);
    assert.equal(a.ced.tax, 0);
    assert.equal(a.property.tax, 1068.48);
    assert.equal(a.net, -1068.48);
  }
  assert.match(vacancyNote, /stesso comune.*50%.*IRPEF e addizionali.*escluse/);
});

test("IND-DOC-03 · riscontro degli importi intermedi di TC-IMU-03, 04 e 05", () => {
  for (const [start, agevolata, ordinaria] of [
    ["2026-03-16", 302.4, 171.36],
    ["2026-03-17", 272.16, 257.04],
  ]) {
    const { months } = imu({ ...example, start }, 2026, false);
    const total = (local) =>
      months
        .filter((m) => m.local === local)
        .reduce((n, m) => n + m.total.toNumber(), 0);
    assert.deepEqual(
      [+total(true).toFixed(2), +total(false).toFixed(2)],
      [agevolata, ordinaria],
    );
  }
  const { units } = imu(
    {
      ...example,
      extras: [
        { category: "C/6", rent: 100 },
        { category: "C/6", rent: 80 },
      ],
    },
    2026,
    false,
  );
  assert.equal(+(units[0].tax + units[1].tax).toFixed(2), 423.36);
  assert.equal(units[2].tax, 137.09);
});

test("V-01 · salvataggio senza zona e compatibilità dei backup F02 e F04", () => {
  for (const zone of [null, 0, "0", ""]) {
    const p = validate(JSON.parse(JSON.stringify({ ...example, zone })));
    assert.equal(p.zone, null);
    assert.deepEqual(quote(p).errors, ["E-ZONA"]);
  }
  for (const zone of [1, 2, 3])
    assert.equal(validate({ ...example, zone: String(zone) }).zone, zone);
  for (const zone of [false, true, {}, [1], -1, 4])
    assert.throws(() => validate({ ...blank, zone }));
});

test("R-01 · le indicazioni IMU rimandano al portale MEF citato nel PDF", () => {
  const entry = catalog.find((c) =>
    c.fonte.endsWith("MEF_Indicazioni_versamento_seconda_rata_IMU_2026.pdf"),
  );
  assert.equal(entry.url, "https://www.finanze.gov.it/");
  assert.match(entry.note, /seconda rata dell’IMU per l’anno 2026/);
  assert.equal(readFileSync(entry.fonte).toString("ascii", 0, 4), "%PDF");
});
