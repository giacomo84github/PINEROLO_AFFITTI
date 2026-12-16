import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  blank,
  example,
  surfaces,
  score,
  quote,
  variation,
  scope,
  K,
  round,
  D,
  inc,
  types,
} from "../src/model.js";
import {
  advances,
  annual,
  cedolare,
  compare,
  deduction,
  imu,
  istat,
  rates,
  irr,
  f24,
} from "../src/finance.js";
import { calendar, pad, workday } from "../src/dates.js";
import { locate as locateF02 } from "./geo-f02.js";
import { locate, toPixel, toWorld } from "../src/geo.js";
import { draft } from "../src/report.js";
import pts from "./zone.json" with { type: "json" };
const read = (file) => fs.readFileSync(file, "utf8");
const expected = [
  ...read("DOCUMENTAZIONE/CASI_TEST.md").matchAll(/^\| (TC-[\w-]+) /gm),
].map((m) => m[1]);
const registered = [];
const eq = assert.deepStrictEqual;
function tc(id, run) {
  registered.push("TC-" + id);
  test("TC-" + id, run);
}
function cases(k, list, run) {
  list.forEach((v, i) => tc(k + "-" + pad(i + 1), () => run(...v)));
}
const has = (list, code) =>
  assert.ok(list.includes(code), code + " in " + list);
const std = {
  ...blank,
  sign: "2026-01-01",
  cert: "two",
  documented: true,
  A: 100,
  zone: 1,
  ape: "D",
  waiver: true,
  substitute: true,
};
const sample = { ...example, years: 5 };
cases(
  "SUP",
  [
    [{ A: 60, Ba: 8, C: 6, B: 15 }, 75.5, 80.4],
    [{ A: 41 }, 41, 53.3],
    [{ A: 41.5 }, 41.5, 51.88, true],
    [{ A: 51 }, 51, 63.75],
    [{ A: 51.5 }, 51.5, 61.8, true],
    [{ A: 67 }, 67, 80.4],
    [{ A: 67.5 }, 67.5, 80.4],
    [{ A: 80 }, 80, 80.4],
    [{ A: 80.2 }, 80.2, 80.2],
    [{ A: 90 }, 90, 90],
    [{ A: 30, Sc: 400 }, 60, 72],
    [{ Mh: 50, Ml: 10 }, 52.5, 63],
    [{ A: 45, So: 10, Te: 20 }, 52.5, 63],
    [{ A: 100, B: 18, C: 8, Sc: 150 }, 131.4, 131.4],
    [{ A: 50, Pc: 12 }, 50, 62.5],
  ],
  (p, c, m, w) => {
    const s = surfaces({ ...blank, ...p });
    eq([s.conv, s.mq], [c, m]);
    if (w) has(s.warnings, "W-SUP-NONMONO");
    if (p.Pc) {
      const a = surfaces({ ...blank, ...p, opts: { parking: true } });
      eq([a.conv, a.mq], [59.6, 71.52]);
    }
    if (c === 80.2)
      eq(surfaces({ ...blank, ...p, opts: { floor: true } }).mq, 80.4);
  },
);
[
  [60, 61, 1.67, false],
  [70, 73, 4.29, true],
  [70, 72.8, 4, false],
  [67, 68.3, 1.94, false],
  [67, 68.5, 2.24, true],
].forEach(([contractArea, A, delta, change], i) =>
  tc("SUP-T" + (i + 1), () => {
    const s = surfaces({ ...blank, A, contractArea });
    eq([s.delta, s.change], [delta, change]);
  }),
);
const band2 = "1b 4b 6a 8 13 14".split(" ");
for (const [id, items, P, N, band, j = false, patch = {}] of [
  ["01", example.items.join(" "), 8, 9, 1, true],
  ["02", "4a 6c 8 13", 2, 4, 3],
  ["03", band2.join(" "), 4.5, 6, 2],
  ["04", "4b 6a 11 12 13 14", 5.5, 6, 2],
  ["05", "4b 6a 8 11 12 13 14", 6, 7, 1],
  ["06", "1a 2 3 4b 5a 6a 9 10", 8, 8, 1],
  ["07", "1b 2 4a 6c 8 10 11 12 13", 6.5, 9, 1],
  ["08", "6d 23 4b 13", 2.5, 3, 3, false, { interventions: true }],
  ["09", "6a 6d 4b", 2, 2, 3],
  ["10a", "7a", 0, 0, 3, false, { cert: "none" }],
  ["10b", "7a", 0.5, 1, 3],
  ["11", "17 4b 6a 13", 2.5, 3, 3, false, { i: 5 }],
  ["12", "17 4b 6a 13", 2.5, 3, 3, false, { e: 5 }],
  ["13", "13 14", 2.5, 3, 3, false, { baths: 2 }],
  ["14", "1a 1b"],
  ["15", "1a 2 3 4b 5a 6a 9 10 11 12 13 14 20", 12.5, 13, 1, true],
])
  tc("PUN-" + id, () => {
    const p = { ...std, items: items.split(" "), ...patch },
      s = score(p);
    if (id === "14") return has(s.errors, "E-ALT-ELEM");
    eq([s.P, s.N, s.band, s.j], [P, N, band, j]);
    if (["09", "11", "12"].includes(id)) {
      const alt = score({ ...p, i: 0, opts: { lift: true, kitchen: true } });
      eq([alt.P, alt.N], id === "09" ? [3, 3] : [3.5, 4]);
    }
  });
const proof = {
  built: "2023-01-01",
  works: "2025-01-01",
  costC: 20000,
  costE: 5000,
  bought: "2025-01-01",
};
const reduced = {
  type: "4+2",
  zone: 2,
  A: 60,
  reason: "Parenti",
  values: { "4+2": 1.35 },
};
for (const [id, p, base, delta, rent, year] of [
  ["01", sample, 402, 26, 506.52, 6078.24],
  [
    "02",
    { type: "6+2", zone: 3, items: band2, A: 52.5, ape: "F" },
    239.4,
    -5,
    227.43,
    2729.16,
  ],
  ["03", reduced, 97.2, 0, 97.2, 1166.4],
  [
    "04",
    { type: "5+2", items: example.items, A: 131.4, b: 20, ape: "A2" },
    683.28,
    20,
    819.94,
    9839.28,
  ],
  [
    "07",
    {
      type: "6+2",
      zone: 3,
      items: example.items,
      A: 90,
      b: 20,
      built: "2021-01-01",
      ape: "G",
    },
    387,
    15,
    445.05,
    5340.6,
  ],
  [
    "09",
    { ...example, b: 20, c: 10, e: 5, h: 10, i: 0, d: 0, ...proof },
    402,
    60,
    643.2,
    7718.4,
  ],
  [
    "11",
    { items: band2, A: 41, ape: "C", d: 5, f: 2.5 },
    239.85,
    7.5,
    257.84,
    3094.08,
  ],
  ["12", { ...reduced, ape: "F" }, 97.2, -5, 92.34, 1108.08],
])
  tc("CAN-" + id, () => {
    const input = { ...std, ...proof, ...p };
    const q = quote(input);
    eq(
      [q.errors, q.base, q.delta, q.rent, q.annual],
      [[], base, delta, rent, year],
    );
    if (id === "07") {
      const a = quote({ ...input, opts: { noMinus: true } });
      eq([a.rent, a.annual], [464.4, 5572.8]);
    }
  });
const sub = { ...std, zone: 2, A: 70, items: band2 };
for (const [id, p, offer, status, extra] of [
  ["05", sub, 400, "W-ECCEDENTE", 78.4],
  ["06", sub, 150, "W-INFERIORE", 0],
  ["10", sample, 450, "CONFORME", 0],
  ["13", sample, 506.52, "CONFORME", 0],
  ["14", sample, 506.53, "W-ECCEDENTE", 0.01],
])
  tc("CAN-" + id, () => {
    const q = quote({ ...p, offers: { "3+2": offer } });
    eq([q.verdict, q.excess], [status, extra]);
    if (id === "05") eq(q.yearExcess, 940.8);
    if (id === "10") eq(q.implicit, 4.4421);
  });
for (const [id, costC] of [
  ["a", 7000],
  ["b", 8000],
  ["c", 7718.4],
  ["d", 8000],
])
  tc("CAN-08" + id, () => {
    const q = quote({
      ...sub,
      costC,
      c: 10,
      works: id === "d" ? "2015-01-01" : proof.works,
    });
    eq(q.base, 321.6);
    eq(q.errors, id === "b" ? [] : ["E-C-SOGLIA"]);
  });
cases(
  "ERR",
  [
    [{ h: 10, i: 5 }, "E-ARR-HI"],
    [{ items: "1b 2 4a 6c 8 10 11 12 13 3".split(" "), j: 10 }, "E-J-SUB"],
    [{ items: band2, j: 10 }, "E-J-SUB"],
    [{ b: 20, built: "2024-01-01", ape: "A1", d: 6 }, "E-BD-CUM"],
    [{ b: 20, built: "2016-01-01" }, "E-B-ANNI"],
    [{ e: 5, costE: 4000 }, "E-E-ARREDO"],
    [{ e: 5, bought: "2020-01-01" }, "E-E-ARREDO"],
    [{ company: true }, "E-FUORI-AMBITO"],
    [{ type: "transitorio" }, "E-FUORI-AMBITO"],
    [{ b: 25 }, "E-RANGE"],
    [{ ape: "Assente" }, "W-APE-ASSENTE"],
    [{ tenantCompany: true }, "W-CEDOLARE-IMPRESA"],
  ],
  (p, code) => {
    const q = quote({ ...std, ...proof, ...p }, "3+2");
    has([...q.errors, ...q.warnings], code);
    if (p.ape === "Assente") eq(q.delta, -5);
  },
);
tc("CED-01", () => eq(cedolare(6078.24, 600, 12, false).tax, 607.82));
tc("CED-02", () => eq(cedolare(7800, 600, 12, true).tax, 1638));
tc("CED-03", () => eq(cedolare(6078.24, 600, 12, false, 50).tax, 303.91));
const feb = {
  ...sample,
  start: "2026-02-01",
  sign: "2026-01-10",
  registered: "2026-02-05",
};
const dates = (type, p = feb) =>
  Object.fromEntries(calendar(p, type).map((e) => [e.id, e.date]));
tc("CED-04", () => {
  const [a, b] = compare(feb).current.years;
  eq(
    [a.ced.base, a.ced.tax, a.ac.total, b.ac.june, b.ac.nov],
    [5571.72, 557.17, 0, 222.87, 334.3],
  );
  const d = dates("3+2");
  eq([d.ced12027, d.ced22027], ["2027-06-30", "2027-11-30"]);
});
for (const [id, t, j, n] of [
  ["a", 50, 0, 0],
  ["b", 200, 0, 200],
  ["c", 300, 120, 180],
])
  tc("CED-05" + id, () => eq(advances(t), { june: j, nov: n, total: j + n }));
tc("CED-06", () =>
  eq(cedolare(1200, 1500, 12, false), { base: 1575, tax: 157.5, pct: 10 }),
);
tc("CED-07", () =>
  eq(annual({ ...sample, arrears: 4, legal: 4 }, "4+4", 500).ced, {
    base: 4000,
    tax: 840,
    pct: 21,
  }),
);
tc("CED-08", () => eq(istat(75), 0));
const boxes = [
  { category: "C/6", rent: 100 },
  { category: "C/6", rent: 80 },
];
cases(
  "IMU",
  [
    [{}, false, 362.88],
    [{}, true, 1028.16],
    [{ start: "2026-03-16" }, false, 473.76, 10],
    [{ start: "2026-03-17" }, false, 529.2, 9],
    [{ extras: boxes }, false, 560.45],
    [{ share: 50 }, false, 181.44],
    [{ resident: false }, false, 771.12],
  ],
  (p, lib, tax, count) => {
    const a = imu({ ...sample, ...p }, 2026, lib);
    eq(a.tax, tax);
    eq(a.units[0].base, 100800);
    if (count) eq(a.months.filter((m) => m.local).length, count);
    if (p.extras) {
      eq(a.units[2].tax, 137.09);
      eq(
        imu({ ...sample, ...p, opts: { extra: true } }, 2026, false).units[2]
          .tax,
        102.82,
      );
    }
    if (p.resident === false)
      eq(
        imu({ ...sample, ...p, opts: { noResidence: true } }, 2026, false).tax,
        362.88,
      );
  },
);
tc("IMU-08", () => eq(rates(sample, 2026).con, 0.48));
tc("IMU-09", () => {
  const t = rates(sample, 2027);
  eq([t.con, t.lib, t.warning], [0.48, 1.02, "W-DATI-SCADUTI"]);
});
tc("IMU-10", () => {
  const d = dates("3+2");
  eq([d.imu12027, d.imu22027], ["2027-06-16", "2027-12-16"]);
});
cases(
  "DET",
  [
    [0, 14000, 495.8],
    [0, 20000, 247.9],
    [0, 35000, 0],
    [1, 14000, 300],
    [1, 20000, 150],
    [0, 12000, 1200, 25],
    [1, 12000, 991.6, 25, 4000],
    [1, 12000, 2000, 25, 12000],
    [0, 14000, 289.22, 40, 6000, 7],
    [0, 15493.71, 495.8],
    [0, 15493.72, 247.9],
    [0, 12000, 495.8, 31],
  ],
  (lib, income, value, age = 40, rent = 6000, n = 12) =>
    eq(
      deduction({ ...sample, age, income, young: true }, !!lib, rent, n),
      value,
    ),
);
cases(
  "DAT",
  [
    ["3+2", {}, { rli: "2026-02-09" }],
    ["3+2", { sign: "2026-03-15", start: "2026-03-01" }, { rli: "2026-03-31" }],
    [
      "3+2",
      {},
      {
        expiry1: "2029-01-31",
        cancel1: "2028-07-31",
        expiry2: "2031-01-31",
        extend1: "2029-03-02",
        cancel2: "2030-07-31",
        expiry3: "2033-01-31",
      },
    ],
    [
      "4+4",
      {},
      {
        expiry1: "2030-01-31",
        cancel1: "2029-07-31",
        expiry2: "2034-01-31",
        cancel2: "2033-07-31",
      },
    ],
    [
      "6+2",
      {},
      { expiry1: "2032-01-31", extend1: "2032-03-01", expiry2: "2034-01-31" },
    ],
    ["4+2", {}, { extend1: "2030-03-04" }],
    [
      "3+2",
      { start: "2026-08-31" },
      { expiry1: "2029-08-30", cancel1: "2029-02-28" },
    ],
    [
      "3+2",
      { demand: "2026-03-08" },
      { notice: "2026-04-06", res: "2026-03-07", diff: "2026-04-07" },
    ],
    ["3+2", {}, { declaration: "2027-06-30" }],
    ["5+2", {}, { expiry1: "2031-01-31", extend1: "2031-03-03" }],
  ],
  (type, patch, want) => {
    const d = dates(type, { ...feb, ...patch });
    for (const [k, v] of Object.entries(want)) eq(d[k], v);
  },
);
const pair = (p) => compare(p).rows.filter((_, i) => !i || i === 4);
const ab = pair(sample);
tc("RED-01", () =>
  eq(
    ab.map((r) => r.first.net),
    [5107.54, 5133.84],
  ),
);
tc("RED-02", () =>
  eq(
    ab.map((r) => r.total),
    [25537.7, 25669.2],
  ),
);
tc("RED-03", () =>
  eq(
    ab.map((r) => r.van),
    [23391.04, 23511.48],
  ),
);
tc("RED-04", () =>
  eq(
    ab.map((r) => r.first.netYield),
    [3.41, 3.42],
  ),
);
tc("RED-05", () => eq(ab[0].parity, 647.23));
tc("RED-06", () => {
  const r = annual({ ...sample, vacant: 2 }, "4+4", 650);
  eq(
    [r.gross, r.ced.tax, r.property.tax, r.net],
    [6500, 1365, 1028.16, 4106.84],
  );
});
tc("RED-07", () =>
  eq(
    pair(example).map((r) => r.total),
    [40860.32, 41070.72],
  ),
);
const [, ...all] = read("DOCUMENTAZIONE/MATRICE_COMBINAZIONI.tsv")
  .trim()
  .split("\n")
  .map((l) => l.split("\t"));
const con = all.slice(0, -1),
  valid = con.filter((r) => r[16] === "SI");
tc("MAT-01", () => {
  eq(all.length, 12289);
  eq(all.at(-1)[1], "4+4");
});
tc("MAT-02", () => eq(valid.length, 6144));
tc("MAT-03", () =>
  eq(
    [0, 1, 4, 6, 9, 10, 11, 12, 13, 15, 21, 26].map((i) => con[251][i]),
    [
      "C00252",
      "3+2",
      "1",
      "DE_N",
      "10",
      "5",
      "2.5",
      "2.5",
      "H",
      "10",
      "60.0",
      "8.00",
    ],
  ),
);
tc("MAT-04", () => eq(Math.max(...valid.map((r) => +r[21])), 60));
tc("MAT-05", () => eq(valid.filter((r) => r[13] === "H+I").length, 0));
tc("MAT-06", () => eq(valid.filter((r) => +r[15] && +r[4] > 1).length, 0));
tc("MAT-07", () =>
  eq(
    [
      ...new Set(
        con.filter((r) => r[1] === "4+2" && r[4] === "2").map((r) => r[24]),
      ),
    ],
    ["4.60"],
  ),
);
tc("MAT-08", () => {
  for (const r of con)
    for (const col of [23, 28, 33]) eq(+r[col], [2.25, 1.8, 1.35][+r[4] - 1]);
});
const geo = JSON.parse(read("public/zone.geojson"));
// V-01 del 16/12/2026, CASI_TEST §11. Il punto e la zona sono dati distinti.
tc("ZON-01", () => {
  const p = {
    ...sample,
    zone: blank.zone,
    lat: blank.lat,
    lon: blank.lon,
    offers: { "3+2": 400 },
  };
  const r = compare(p);
  eq([r.a.mq, r.s.band], [80.4, 1]);
  for (const row of r.rows.slice(0, 4)) {
    eq(row.q.errors, ["E-ZONA"]);
    eq(
      [row.q.min, row.q.max, row.q.rent, row.years],
      [undefined, undefined, undefined, undefined],
    );
    eq(draft(p, { ...r, current: row }), []);
  }
  eq(r.rows.at(-1).first.net, 5133.84);
});
tc("ZON-02", () => {
  const hospital = [7.3196319, 44.8827029];
  const touch = toWorld(geo.metadata, 5050, 2250);
  const markers = [hospital, touch].map(([lon, lat]) => {
    const point = locate(geo, [lon, lat]);
    eq(Object.keys(point).sort(), ["onMap", "x", "y"]);
    eq(point.onMap, true);
    const p = { ...sample, zone: blank.zone, lat, lon };
    for (const { q } of compare(p).rows.slice(0, 4)) {
      eq(q.errors, ["E-ZONA"]);
      eq(q.warnings, []);
    }
    return point;
  });
  assert.notDeepEqual(markers[0], markers[1]);
});
tc("ZON-03", () => {
  const blue = { ...sample, zone: 2 };
  const moved = { ...blue, lon: 7.3196319, lat: 44.8827029 };
  eq([quote(sample).top, quote(blue).top, quote(moved).top], [5, 4.5, 4.5]);
  eq(quote(moved).rent, 455.87);
  const cleared = quote({ ...moved, zone: blank.zone });
  eq(cleared.errors, ["E-ZONA"]);
  eq(cleared.rent, undefined);
});
test("Copertura esatta degli ID Opus", () => {
  eq(expected.length, 125);
  eq(expected.sort(), registered.sort());
});
for (const { x, y, point, zone, dist, proposed } of pts)
  test("Geometria storica F02 · " + x + "," + y, () => {
    const z = locateF02(geo, point);
    eq(
      [z.zone, z.proposed, z.warning],
      [zone, proposed, dist < 25 ? "W-ZONA-CONFINE" : null],
    );
    const pixel = toPixel(geo.metadata, point);
    assert.ok(
      Math.hypot(pixel[0] - (x * 14291) / 1800, pixel[1] - (y * 14291) / 1800) <
        1,
    );
  });
test("Prodotto cartesiano, esclusioni, aliquote e intervalli per tutte le zone", () => {
  const keys = new Set();
  let checked = 0;
  for (const [index, r] of con.entries()) {
    const id = "C" + String(index + 1).padStart(5, "0");
    eq(r.length, 46);
    eq(r[0], id);
    const [, type, , pr, band, pRange, e, b, d, c, furn, f, g, h, , j] = r;
    const cls = { A1A4: "A1", ABC: "B", FGNC: "F", DE: "D" }[e.split("_")[0]];
    assert.ok(
      types.slice(0, 4).includes(type) &&
        cls &&
        [e.split("_")[0], e.split("_")[0] + "_N"].includes(e),
    );
    eq(
      [r[2], pr, pRange],
      ["CONCORDATO_ART2C3", "2", ["P>=6", "4.5<=P<=5.5", "0<=P<=4"][band - 1]],
    );
    for (const [v, limit] of [
      [c, 10],
      [furn, 5],
      [f, 2.5],
      [g, 2.5],
      [j, 10],
    ])
      assert.ok(+v === 0 || +v === limit);
    eq(+r[14], { NESSUNO: 0, H: 10, I: 5, "H+I": 15 }[h]);
    keys.add([type, band, e, c, furn, f, g, h, j].join("|"));
    const p = {
      ...std,
      ...proof,
      type,
      reason: "ASLO",
      items: [example.items, band2, []][band - 1],
      ape: cls,
      b: e.endsWith("_N") ? 20 : 0,
      d: e.endsWith("_N") ? 0 : Math.max(0, K.energia[cls]),
      c: +c,
      e: +furn,
      f: +f,
      g: +g,
      j: +j,
      h: h.includes("H") ? 10 : 0,
      i: h.includes("I") ? 5 : 0,
    };
    const a = surfaces(p),
      s = score(p);
    eq(s.band, +band);
    const rules = [
      h === "H+I" ? "h e i non cumulabili (Accordo cap. IX lett. h)" : "",
      +j && +band > 1 ? "j richiede punteggio >=8 quindi subfascia 1" : "",
    ].filter(Boolean);
    eq(r[17], rules.join("; "));
    eq(r[18], ["c", "e", "j"].filter((k) => p[k]).join(","));
    eq(r[19], p.e || p.h || p.i ? "NO" : "SI");
    eq(r.slice(37), [
      "10",
      "0.48",
      "75",
      "0.36",
      "495.80",
      "247.90",
      "L2",
      "SI",
      "NO",
    ]);
    for (const zone of [1, 2, 3]) {
      const q = quote({ ...p, zone }, type, a, s);
      eq(q.errors.length, rules.length, id);
      eq(r[16], q.errors.length ? "NO" : "SI", id);
      eq(
        [p.b, q.vals.d, q.negative, q.delta, q.maxDelta],
        [+b, +d, +r[20], +r[21], +r[21]],
        id,
      );
      const k = 22 + 5 * (zone - 1);
      eq(
        [
          K.minimi[band - 1],
          q.low,
          q.top,
          round(inc(q.low, q.negative)),
          round(inc(q.top, q.maxDelta)),
        ],
        r.slice(k, k + 5).map(Number),
        id,
      );
      if (r[16] === "SI") {
        eq(
          [q.min, q.max],
          [
            round(D(r[k + 1]).mul(D(100).add(r[20]))),
            round(D(r[k + 2]).mul(D(100).add(r[21]))),
          ],
          id,
        );
        checked++;
      }
    }
  }
  eq(keys.size, 12288);
  eq(checked, 18432);
  eq(all.at(-1).slice(37), [
    "21",
    "1.02",
    "100",
    "1.02",
    "300.00",
    "150.00",
    "L1",
    "NO",
    "NO",
  ]);
});
test("Arrotondamento F24, TIR, Pasquetta", () => {
  eq(f24(6.5), 7);
  eq(irr([110], 100, 0), 10);
  eq(workday("2026-04-04"), "2026-04-07");
});
test("Ipotesi prudenti e alternative esplicite", () => {
  eq(surfaces({ ...std, Ve: 20 }).conv, 100);
  eq(surfaces({ ...std, Ve: 20, opts: { veranda: true } }).conv, 105);
  eq(surfaces({ ...std, A: 41.5, opts: { join: true } }).mq, 53.3);
  has(quote({ ...sample, deposit: 1 }).errors, "E-GARANZIE");
  eq(quote({ ...sample, deposit: 1, opts: { either: true } }).errors, []);
  has(quote({ ...sample, cert: "one" }).errors, "E-CERT");
  eq(imu({ ...sample, cert: "one" }, 2026, false).tax, 1028.16);
  eq(
    imu({ ...sample, cert: "one", opts: { single: true } }, 2026, false).tax,
    771.12,
  );
});
test("Il canone eccedente non entra nel confronto né nella bozza", () => {
  const p = { ...sample, offers: { "3+2": 506.53 } };
  const r = compare(p);
  eq(r.current.first, undefined);
  eq(draft(p, r), []);
});
test("Input fuori ambito e importazione non attendibile", async () => {
  const { validate } = await import("../src/storage.js");
  eq(validate(blank), blank);
  eq(validate(sample), sample);
  for (const field of [
    { years: 100000 },
    { start: "2026-02-31" },
    { items: ["non valido"] },
    { others: [null] },
    { rates: { 2028: {} } },
    { gap: -1 },
    { arrears: 13 },
    { values: { "5+2": "<script>" } },
  ])
    assert.throws(() => validate({ ...blank, ...field }));
  has(quote({ ...std, type: "studenti" }).errors, "E-FUORI-AMBITO");
});
test("Fisco · anno parziale, mesi senza residenza e calcolo di cassa", () => {
  const p = { ...sample, resFrom: "2026-07-01", cash: true };
  const [x, y] = compare(p).current.years;
  eq(x.property.tax, 567);
  eq(x.deduction, 247.9);
  eq(x.flow, 5511.24);
  eq(y.flow, 4499.72);
  eq(advances(300, true), { june: 150, nov: 150, total: 300 });
});
test("Le 77 fonti sono integre e l’elenco contiene 33 uffici con coordinate", async () => {
  const { createHash } = await import("node:crypto");
  const sources = JSON.parse(read("src/data/fonti.json"));
  eq(sources.length, 77);
  for (const { fonte, sha256 } of sources)
    eq(
      createHash("sha256").update(fs.readFileSync(fonte)).digest("hex"),
      sha256,
    );
  const { uffici } = JSON.parse(read("DOCUMENTAZIONE/ELENCO_UFFICI.json"));
  eq(new Set(uffici.map((o) => o.id)).size, 33);
  for (const o of uffici)
    assert.ok(
      o.coordinate.lat && o.coordinate.lon && o.fonte.url && o.indirizzo.via,
    );
});
