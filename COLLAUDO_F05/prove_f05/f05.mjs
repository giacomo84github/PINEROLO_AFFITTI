import { blank, example, score, quote, scope } from "../../src/model.js";
import { compare, deduction, annual } from "../../src/finance.js";
import { calendar, endOfTerm, workday, months, days } from "../../src/dates.js";
import { draft } from "../../src/report.js";
import fs from "node:fs";
const out = []; const T = (id, d, g, e) => out.push([id, d, JSON.stringify(e), JSON.stringify(g), JSON.stringify(g) === JSON.stringify(e) ? "PASS" : "FAIL"]);
const std = { ...blank, sign: "2026-01-01", cert: "two", documented: true, A: 100, zone: 1, ape: "D", waiver: true, substitute: true, resident: true, rent: 600 };
// A-01 zona manuale
const nz = { ...example, zone: 0 };
T("F05-ZON-01", "Senza zona: E-ZONA e stato 'Zona da scegliere' per ogni concordato", ["3+2","4+2","5+2","6+2"].map(t => { const q = quote(nz, t); return q.errors.includes("E-ZONA") && q.status === "Zona da scegliere" && q.max === undefined; }), [true,true,true,true]);
const rz = compare({ ...nz, offers: { "3+2": 400 } });
T("F05-ZON-02", "Senza zona: nessuna proiezione per i concordati, anche con canone offerto; 4+4 disponibile", rz.rows.map(r => !!r.first), [false,false,false,false,true]);
T("F05-ZON-03", "Senza zona: nessuna bozza All. 8", draft(nz, compare(nz)), []);
T("F05-ZON-04", "Le coordinate non influiscono sulla zona (ospedale con zona 3 scelta)", quote({ ...example, zone: 3, lat: "44.8827029", lon: "7.3196319" }).top, quote({ ...example, zone: 3 }).top);
T("F05-ZON-05", "Zona fuori dominio (4) trattata come non scelta", quote({ ...example, zone: 4 }).errors.includes("E-ZONA"), true);
// A-04
T("F05-AMB-01", "4+4 stipulato 31/12/2024 ammesso", quote({ ...std, sign: "2024-12-31", free: 800 }, "4+4").errors, []);
T("F05-AMB-02", "3+2 stipulato 31/12/2024 fuori ambito", quote({ ...std, sign: "2024-12-31" }, "3+2").errors.includes("E-FUORI-AMBITO"), true);
T("F05-AMB-03", "Confronto con stipula 2024: concordati esclusi, 4+4 calcolato", compare({ ...example, sign: "2024-12-31", free: 650 }).rows.map(r => !!r.first), [false,false,false,false,true]);
// A-05: confronto esaustivo con riferimento indipendente (art. 2963 c.c.: giorno prima dell'anniversario; 29/02 -> 28/02)
function ref(start, n) { const [y, m, d] = start.split("-").map(Number); const first = new Date(Date.UTC(y + n, m - 1, 1)); const ann = new Date(+first + (d - 1) * 864e5); return new Date(+ann - 864e5).toISOString().slice(0, 10); }
let bad = [], tot = 0;
for (let t = Date.UTC(2025, 0, 1); t <= Date.UTC(2032, 11, 31); t += 864e5) { const s = new Date(t).toISOString().slice(0, 10); for (const n of [1, 3, 4, 5, 6, 7, 8, 9, 12]) { tot++; if (endOfTerm(s, n) !== ref(s, n)) bad.push([s, n, endOfTerm(s, n), ref(s, n)]); } }
T("F05-DAT-01", "Fine termine: " + tot + " combinazioni decorrenza 2025-2032 x durate 1..12 contro riferimento indipendente", bad.length, 0);
const e = (s, t) => Object.fromEntries(calendar({ ...std, years: 12, start: s, sign: s }, t).map(x => [x.id, x.date]));
const l = e("2028-02-29", "3+2");
T("F05-DAT-02", "29/02/2028 3+2: disdetta 28/08/2030, scadenza 28/02/2031, RLI 31/03/2031 (30/03 domenica)", [l.cancel1, l.expiry1, l.extend1], ["2030-08-28", "2031-02-28", "2031-03-31"]);
T("F05-DAT-03", "Regressione TC-DAT-03/05/07", [e("2026-02-01","3+2").expiry1, e("2026-02-01","6+2").extend1, e("2026-08-31","3+2").expiry1, e("2026-08-31","3+2").cancel1], ["2029-01-31","2032-03-01","2029-08-30","2029-02-28"]);
const r4 = e("2028-02-29", "4+4");
T("F05-DAT-04", "29/02/2028 4+4: scadenze 28/02/2032 (bisestile: 28 e non 29) e 28/02/2036", [r4.expiry1, r4.expiry2], ["2032-02-28", "2036-02-28"]);
T("F05-DAT-05", "Rendiconto annuale dal 29/02/2028: 28/02/2029 e 28/02/2032", [e("2028-02-29","3+2").cost2028, e("2028-02-29","3+2").cost2031], ["2029-02-28", "2032-02-28"]);
// A-06
const sc = (items, baths = 0) => { const s = score({ ...std, items, baths }); return [s.P, s.N, s.errors.includes("E-SERVIZI")]; };
T("F05-SRV-01", "14 senza 13 -> E-SERVIZI, 0 punti", sc(["14"]), [0, 0, true]);
T("F05-SRV-02", "13+14 -> 1,5 punti", sc(["13","14"]), [1.5, 2, false]);
T("F05-SRV-03", "13+14+2 ulteriori -> 2,5 punti, 3 elementi (TC-PUN-13)", sc(["13","14"], 2), [2.5, 3, false]);
T("F05-SRV-04", "13 + 1 ulteriore senza 14 -> E-SERVIZI", sc(["13"], 1), [0.5, 1, true]);
T("F05-SRV-05", "servizi ulteriori non interi (1,5) -> E-SERVIZI", sc(["13","14"], 1.5)[2], true);
T("F05-SRV-06", "E-SERVIZI blocca il canone (stato Da correggere)", quote({ ...std, items: ["14"] }).status, "Da correggere");
// A-11 detrazione giovani: decorrenza luglio 2026, 4 periodi 2026..2029
const pY = { ...std, start: "2026-07-01", sign: "2026-07-01", income: 10000, young: true, age: 25, tenants: 1 };
T("F05-DET-01", "Giovani: periodi 2026-2029 con quota giovani, 2030 no", [2026, 2029, 2030].map(y => annual({ ...pY, year: y }, "3+2", 500, y).deduction), [600, 1200, 495.8]);
T("F05-DET-02", "Anno precedente la decorrenza: nessuna quota giovani", deduction(pY, false, 6000, 12, -1), 495.8);
// A-14 sfitto 12 mesi: cedolare 0, IMU presente
const v = annual({ ...std, vacant: 12, year: 2026 }, "3+2", 500, 2026);
T("F05-SFI-01", "12 mesi sfitti: cedolare 0, IMU > 0", [v.ced.tax, v.property.tax > 0], [0, true]);
console.log(out.map(r => r.join("\t")).join("\n")); if (bad.length) console.log(bad.slice(0, 5));
fs.writeFileSync("f05.tsv", out.map(r => r.join("\t")).join("\n") + "\n");
