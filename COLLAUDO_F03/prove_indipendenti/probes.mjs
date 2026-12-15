import { blank, example, surfaces, score, quote, scope, K } from "../../src/model.js";
import { advances, cedolare, deduction, imu, annual, compare, rates } from "../../src/finance.js";
import { calendar, workday, holiday, months, days } from "../../src/dates.js";
const out = [];
const T = (id, desc, got, exp) => {
  const ok = JSON.stringify(got) === JSON.stringify(exp);
  out.push([id, desc, JSON.stringify(exp), JSON.stringify(got), ok ? "PASS" : "FAIL"]);
};
const std = { ...blank, sign: "2026-01-01", start: "2026-01-01", cert: "two", documented: true, A: 100, zone: 1, ape: "D", waiver: true, substitute: true, resident: true, rent: 1000 };
// Acconti cedolare
T("IND-ACC-01", "acconto: 51,65 esente", advances(51.65).total, 0);
T("IND-ACC-02", "acconto: 51,66 unico novembre", [advances(51.66).june, advances(51.66).nov], [0, 51.66]);
T("IND-ACC-03", "acconto: 257,51 unico novembre", advances(257.51).june, 0);
T("IND-ACC-04", "acconto: 257,52 40/60", [advances(257.52).june, advances(257.52).nov], [103.01, 154.51]);
T("IND-ACC-05", "acconto ISA 50/50", [advances(1000, true).june, advances(1000, true).nov], [500, 500]);
// Cedolare
T("IND-CED-01", "cedolare 10% su canone > rendita", cedolare(6000, 500, 12, false).tax, 600);
T("IND-CED-02", "cedolare 21% libero", cedolare(6000, 500, 12, true).tax, 1260);
T("IND-CED-03", "base = rendita x 1,05 se canone inferiore", cedolare(400, 1000, 12, false).tax, 105);
T("IND-CED-04", "quota 50%", cedolare(6000, 500, 12, false, 50).tax, 300);
// IMU
const im = (p, lib = false) => imu({ ...std, ...p }, 2026, lib).tax;
T("IND-IMU-01", "IMU concordato residente+attestazione+sostitutiva: 1000x168x0,48%x75%", im({}), 604.8);
T("IND-IMU-02", "IMU libero 1,02%", im({}, true), 1713.6);
T("IND-IMU-03", "IMU sfitto 12 mesi a disposizione 1,06%", im({ vacant: 12, empty: true }), 1780.8);
T("IND-IMU-04", "IMU concordato senza residenza: 1,02% x 75%", im({ resident: false }), 1285.2);
T("IND-IMU-05", "IMU concordato senza sostitutiva: 1,02% x 75%", im({ substitute: false }), 1285.2);
T("IND-IMU-06", "IMU concordato senza attestazione: 1,02% pieno", im({ cert: "none" }), 1713.6);
T("IND-IMU-07", "IMU residenza dal 17/03 (mese non computato)", im({ resFrom: "2026-03-17" }), +(((604.8 / 12) * 9 + (1285.2 / 12) * 3)).toFixed(2));
T("IND-IMU-08", "IMU residenza dal 16/03 (mese computato)", im({ resFrom: "2026-03-16" }), +(((604.8 / 12) * 10 + (1285.2 / 12) * 2)).toFixed(2));
T("IND-IMU-09", "IMU pertinenza C/6 ridotta 75%", imu({ ...std, extras: [{ category: "C/6", rent: 100 }] }, 2026, false).tax, 665.28);
T("IND-IMU-10", "IMU seconda C/6 (ulteriore) senza agevolazioni", imu({ ...std, extras: [{ category: "C/6", rent: 100 }, { category: "C/6", rent: 100 }] }, 2026, false).tax, 836.64);
T("IND-IMU-11", "Aliquote 2027 non deliberate: avviso W-DATI-SCADUTI", rates(std, 2027).warning, "W-DATI-SCADUTI");
// Detrazioni conduttore
const de = (p, lib = false, ann = 6000, age = 0) => deduction({ ...blank, tenants: 1, ...p }, lib, ann, 12, age);
T("IND-DET-01", "detrazione concordato 15.493,71", de({ income: 15493.71 }), 495.8);
T("IND-DET-02", "detrazione concordato 15.493,72", de({ income: 15493.72 }), 247.9);
T("IND-DET-03", "detrazione concordato oltre 30.987,41", de({ income: 30987.42 }), 0);
T("IND-DET-04", "detrazione libero fascia 1", de({ income: 10000 }, true), 300);
T("IND-DET-05", "giovane 25 anni canone 6000: 20% = 1200", de({ income: 10000, young: true, age: 25 }), 1200);
T("IND-DET-06", "giovane canone 12000: tetto 2000", de({ income: 10000, young: true, age: 25 }, false, 12000), 2000);
T("IND-DET-07", "giovane canone 3000: minimo 991,60", de({ income: 10000, young: true, age: 25 }, false, 3000), 991.6);
T("IND-DET-08", "giovane 31 anni: escluso", de({ income: 10000, young: true, age: 31 }), 495.8);
T("IND-DET-09", "giovane 5° anno: escluso", de({ income: 10000, young: true, age: 22 }, false, 6000, 4), 495.8);
T("IND-DET-10", "due conduttori: ripartizione", de({ income: 10000, tenants: 2 }), 247.9);
// Superfici soglie
const sm = (p) => { const s = surfaces({ ...blank, ...p }); return [s.conv, s.mq]; };
T("IND-SUP-01", "S=41,00 -> x1,30", sm({ A: 41 }), [41, 53.3]);
T("IND-SUP-02", "S=41,01 -> x1,25", sm({ A: 41.01 }), [41.01, 51.26]);
T("IND-SUP-03", "S=67,01 -> 80,40", sm({ A: 67.01 }), [67.01, 80.4]);
T("IND-SUP-04", "S=80,00 -> 80,40", sm({ A: 80 }), [80, 80.4]);
T("IND-SUP-05", "S=80,01 -> 80,01", sm({ A: 80.01 }), [80.01, 80.01]);
T("IND-SUP-06", "scoperto oltre limite: 10% capped a A+Mh+Ml", sm({ A: 20, Sc: 1000 }), [40, 52]);
T("IND-SUP-07", "tolleranza 2% esatta (limite incluso)", surfaces({ ...blank, A: 61.2, contractArea: 60 }).change, false);
T("IND-SUP-08", "tolleranza 4% oltre 67 (esatta 4%)", surfaces({ ...blank, A: 72.8, contractArea: 70 }).change, false);
// Punteggio
const sc = (items, extra = {}) => { const s = score({ ...std, items, ...extra }); return [s.P, s.N, s.band, s.j]; };
T("IND-PUN-01", "P=4,5 -> subfascia 2", sc(["4b", "6a", "11", "12", "13"]), [4.5, 5, 2, false]);
T("IND-PUN-02", "P=5,99 non possibile; P=6 -> subfascia 1", sc(["4b", "6a", "11", "12", "13", "8", "16"]), [5.5, 7, 2, false]);
T("IND-PUN-03", "P=8 e N=8 -> j non ammessa", sc(["1a", "2", "3", "4b", "5a", "6a", "9", "10"]), [8, 8, 1, false]);
T("IND-PUN-04", "19 escluso se alloggio <= 100", sc(["19"]), [0, 0, 3, false]);
T("IND-PUN-05", "19 conta se alloggio > 100", score({ ...std, A: 100.01, items: ["19"] }).P, 1);
T("IND-PUN-06", "6d+23 punto unico (k)", sc(["6d", "23"], { interventions: true }), [1, 1, 3, false]);
T("IND-PUN-07", "elemento 15 senza elemento 14 (verifica coerenza)", sc([], { baths: 2 }), [1, 1, 3, false]);
// Variazioni e incompatibilita
const qq = (p, t = "3+2") => quote({ ...std, items: example.items, ...p }, t);
T("IND-VAR-01", "h+i incompatibili", qq({ h: 10, i: 5 }).errors.includes("E-ARR-HI"), true);
T("IND-VAR-02", "b con d positiva incompatibili", qq({ b: 20, d: 5, ape: "B", built: "2024-01-01" }).errors.includes("E-BD-CUM"), true);
T("IND-VAR-03", "j fuori subfascia 1", quote({ ...std, items: ["13"], j: 10 }, "3+2").errors.includes("E-J-SUB"), true);
T("IND-VAR-04", "c richiede spesa > 24 canoni base", qq({ c: 10, works: "2025-01-01", costC: 100 }).errors.includes("E-C-SOGLIA"), true);
T("IND-VAR-05", "riduzione 10% senza attestazione bilaterale", qq({ reason: "x", cert: "one" }).errors.includes("E-CERT"), true);
T("IND-VAR-06", "riduzione 11% fuori range", qq({ reason: "x", reduction: 11 }).errors.includes("E-RANGE"), true);
T("IND-VAR-07", "classe G applica -5% automatico", qq({ ape: "G" }).vals.d, -5);
T("IND-VAR-08", "classe A2 d=+6 ammessa", qq({ ape: "A2", d: 6 }).errors, []);
T("IND-VAR-09", "d=+5 con classe D -> E-RANGE", qq({ d: 5 }).errors.includes("E-RANGE"), true);
T("IND-VAR-10", "canone offerto oltre il massimo -> Non conforme", qq({ offers: { "3+2": 99999 } }).status, "Non conforme");
T("IND-VAR-11", "valore euro/mq sotto minimo -> E-VALORE", qq({ values: { "3+2": 1 } }).errors.includes("E-VALORE"), true);
// Ambito
T("IND-AMB-01", "stipula 2024 concordato fuori ambito", scope({ ...std, sign: "2024-12-31" }).errors, ["E-FUORI-AMBITO"]);
T("IND-AMB-02", "stipula 2024 4+4 libero (non dipende dall'Accordo)", quote({ ...std, sign: "2024-12-31", free: 800 }, "4+4").errors, []);
T("IND-AMB-03", "A/10 fuori ambito", scope({ ...std, category: "A/10" }).errors, ["E-FUORI-AMBITO"]);
T("IND-AMB-04", "locatore impresa fuori ambito", scope({ ...std, company: true }).errors, ["E-FUORI-AMBITO"]);
// Date
const ev = (p, t) => Object.fromEntries(calendar({ ...std, years: 12, ...p }, t).map((e) => [e.id, e.date]));
const e1 = ev({ start: "2026-02-01", sign: "2026-02-01" }, "6+2");
T("IND-DAT-01", "TC-DAT-05 6+2 01/02/2026 scadenza", e1.expiry1, "2032-01-31");
T("IND-DAT-02", "TC-DAT-05 RLI proroga 01/03/2032", e1.extend1, "2032-03-01");
T("IND-DAT-03", "TC-DAT-05 fine proroga", e1.expiry2, "2034-01-31");
const e2 = ev({ start: "2026-01-15", sign: "2026-01-15" }, "3+2");
T("IND-DAT-04", "RLI 15/01+30 = 14/02 sabato -> 16/02", e2.rli, "2026-02-16");
const e3 = ev({ registered: "2026-02-05" }, "3+2");
T("IND-DAT-05", "comunicazione +60 = Lunedi dell'Angelo non slitta", e3.notice, "2026-04-06");
const e4 = ev({ start: "2026-01-01", sign: "2026-01-01" }, "4+4");
T("IND-DAT-06", "4+4 scadenze 4, 8, 12 anni", [e4.expiry1, e4.expiry2, e4.expiry3], ["2029-12-31", "2033-12-31", "2037-12-31"]);
T("IND-DAT-07", "disdetta 6 mesi prima 4+4", e4.cancel1, "2029-06-30");
const e5 = ev({ start: "2028-02-29", sign: "2028-02-29" }, "3+2");
T("IND-DAT-08", "decorrenza 29/02/2028: 1a scadenza 28/02/2031", e5.expiry1, "2031-02-28");
const e6 = ev({ start: "2026-01-31", sign: "2026-01-31" }, "3+2");
T("IND-DAT-09", "decorrenza 31/01/2026: scadenza 30/01/2029", e6.expiry1, "2029-01-30");
T("IND-DAT-10", "4 ottobre festivo dal 2026 (L. 151/2025), non nel 2024 (venerdi)", [!!holiday("2027-10-04"), !!holiday("2024-10-04")], [true, false]);
T("IND-DAT-11", "4 ottobre 2027 (lunedi) festivo -> slittamento", workday("2027-10-04"), "2027-10-05");
T("IND-DAT-12", "Pasquetta 2027 = 29/03", workday("2027-03-29"), "2027-03-30");
T("IND-DAT-13", "8 dicembre festivo", workday("2026-12-08"), "2026-12-09");
T("IND-DAT-14", "2 giugno festivo -> slittamento", workday("2026-06-02"), "2026-06-03");
T("IND-DAT-15", "festivita patronale locale non sposta termini fiscali (giorno feriale qualsiasi)", workday("2026-08-07"), "2026-08-07");
// Confronto
const r = compare({ ...example, years: 5, free: 900 });
const lib = r.rows.find((x) => x.q.type === "4+4");
T("IND-CMP-01", "confronto contiene 5 contratti", r.rows.map((x) => x.q.type), ["3+2", "4+2", "5+2", "6+2", "4+4"]);
const con = r.rows.find((x) => x.q.type === "3+2");
if (con.parity) {
  // Verifica pareggio: con canone libero = parity, netto libero ~ netto concordato
  const r2 = compare({ ...example, years: 5, free: con.parity });
  const l2 = r2.rows.find((x) => x.q.type === "4+4").first.net, c2 = r2.rows.find((x) => x.q.type === "3+2").first.net;
  T("IND-CMP-02", "4+4 di pareggio: netto libero = netto concordato (+-1 euro)", Math.abs(l2 - c2) <= 1, true);
}
console.log(out.map((r) => r.join("\t")).join("\n"));
import fs from "node:fs";
fs.writeFileSync("probes.tsv", out.map((r) => r.join("\t")).join("\n") + "\n");
