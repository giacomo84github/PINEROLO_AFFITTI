import { blank, elements, types, K } from "./model.js";

function storage(mode, run) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("pinerolo-affitti-v1", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("pratiche");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result,
        tx = db.transaction("pratiche", mode);
      const result = run(tx.objectStore("pratiche"));
      tx.oncomplete = () => {
        db.close();
        resolve(result.result);
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
export const list = () => storage("readonly", (s) => s.getAll());
export const save = (id, data) =>
  storage("readwrite", (s) =>
    s.put({ id, data, modified: new Date().toISOString() }, id),
  );
export const remove = (id) => storage("readwrite", (s) => s.delete(id));

const str = "name address cadastral owner tenant ownerId tenantId reason".split(
  " ",
);
const dates =
  "sign start end move registered demand transfer revision resFrom resTo depositDate built works bought effDate".split(
    " ",
  );
function check(ok) {
  if (!ok)
    throw new Error("Dati della pratica non validi o versione incompatibile.");
}
const num = (v, min = 0, max = 1e10) =>
  check(
    ["string", "number"].includes(typeof v) &&
      (v === "" || /^-?\d+(?:\.\d+)?$/.test(String(v))) &&
      Number.isFinite(+v) &&
      +v >= min &&
      +v <= max,
  );
export function validate(data) {
  check(data?.version === 1 && types.includes(data.type));
  const p = { ...blank, ...data };
  // Nelle pratiche F02 e F04 lo zero rappresentava una zona non scelta.
  check([null, "", 0, "0", 1, "1", 2, "2", 3, "3"].includes(p.zone));
  p.zone = Number(p.zone) || null;
  for (const [k, v] of Object.entries(p)) {
    if (k === "answers") {
      check(v && Object.getPrototypeOf(v) === Object.prototype);
      for (const [field, answer] of Object.entries(v)) {
        check(
          /^[A-Za-z0-9+]{1,36}$/.test(field) &&
            typeof answer === "string" &&
            answer.length <= 500,
        );
        if (/^pct/.test(field)) num(answer, 0, 100);
      }
      continue;
    }
    check(Object.hasOwn(blank, k));
    if (k === "zone") continue;
    if (typeof blank[k] === "boolean") check(typeof v === "boolean");
    else if (
      str.includes(k) ||
      ["ape", "future", "category", "cert", "type"].includes(k)
    )
      check(typeof v === "string" && v.length <= 500);
    else if (dates.includes(k))
      check(
        typeof v === "string" &&
          ((!v && (p.answers || !["sign", "start"].includes(k))) ||
            (/^20\d\d-\d\d-\d\d$/.test(v) &&
              new Date(v).toISOString().slice(0, 10) === v)),
      );
    else if (typeof blank[k] === "object")
      check(
        v &&
          typeof v === "object" &&
          Array.isArray(v) === Array.isArray(blank[k]),
      );
    else num(v, ["lat", "lon", "growth", "discount"].includes(k) ? -180 : 0);
  }
  check(
    ((p.answers && p.ape === "") || Object.hasOwn(K.energia, p.ape)) &&
      (!p.future || Object.hasOwn(K.energia, p.future)) &&
      /^A\/([1-9]|10|11)$/.test(p.category) &&
      ["none", "one", "two"].includes(p.cert),
  );
  check(
    p.items.every(
      (k) => typeof k === "string" && Object.hasOwn(elements, k) && k !== "15",
    ) && new Set(p.items).size === p.items.length,
  );
  for (const row of p.extras) {
    check(["C/2", "C/6", "C/7"].includes(row.category));
    num(row.rent);
  }
  for (const row of p.others) {
    num(row.share, 0, 100);
    check(typeof row.name === "string");
  }
  for (const dict of [p.values, p.offers, p.newCaps])
    for (const [k, v] of Object.entries(dict)) {
      check(types.includes(k));
      num(v);
    }
  for (const dict of [p.opts, p.done])
    for (const v of Object.values(dict)) check(typeof v === "boolean");
  for (const [k, v] of Object.entries(p.rates)) {
    check(/^20\d\d$/.test(k));
    for (const key of ["con", "lib", "vuoto"]) num(v[key], 0, 10);
  }
  for (const [k, max] of Object.entries({
    year: 2099,
    years: 40,
    renewYears: 20,
    tenants: 100,
  }))
    check(Number.isInteger(+p[k]) && +p[k] >= 1 && +p[k] <= max);
  check(
    +p.year >= 2025 && +p.discount > -100 && (p.answers || (p.sign && p.start)),
  );
  for (const k of [
    "baths",
    "tenants",
    "age",
    "vacant",
    "arrears",
    "legal",
    "gap",
  ])
    check(Number.isInteger(+p[k]));
  for (const k of ["vacant", "arrears", "legal", "gap"]) check(+p[k] <= 12);
  check(
    +p.legal <= +p.arrears &&
      +p.release <= 100 &&
      +p.growth >= -100 &&
      +p.share > 0 &&
      +p.share <= 100 &&
      +p.deposit <= 3,
  );
  if (p.start) check(p.start >= "2000-01-01" && p.start <= "2099-12-31");
  for (const v of Object.values(p.rates))
    check(["con", "lib", "vuoto"].every((k) => v[k] !== ""));
  return p;
}
