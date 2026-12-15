import { blank, example, surfaces, quote } from "../../src/model.js";
import { imu, compare } from "../../src/finance.js";
import fs from "node:fs";
const out = []; const T = (id, d, g, e) => out.push([id, d, JSON.stringify(e), JSON.stringify(g), JSON.stringify(g) === JSON.stringify(e) ? "PASS" : "FAIL"]);
const std = { ...blank, sign: "2026-01-01", cert: "two", documented: true, A: 100, zone: 1, ape: "D", waiver: true, substitute: true, resident: true, rent: 600 };
// Q-06 home: base soglie = superficie dell'alloggio (A+Mh+Ml) anziche S_conv
T("IND-OPT-01", "Q-06 'home': soglia sull'alloggio (A 40 + box 20 -> conv 56, base 40 -> x1,30 = 72,80)", surfaces({ ...blank, A: 40, B: 20, opts: { home: true } }).mq, 72.8);
T("IND-OPT-02", "Q-06 predefinito: soglia su S_conv 56 -> x1,20 = 67,20", surfaces({ ...blank, A: 40, B: 20, opts: {} }).mq, 67.2);
// Q-08 noEH
T("IND-OPT-03", "Q-08 'noEH': e)+h) -> E-ARR-EH", quote({ ...std, items: example.items, e: 5, h: 10, bought: "2025-06-01", costE: 6000, opts: { noEH: true } }).errors.includes("E-ARR-EH"), true);
T("IND-OPT-04", "Q-08 predefinito: e)+h) ammesse", quote({ ...std, items: example.items, e: 5, h: 10, bought: "2025-06-01", costE: 6000 }).errors, []);
// Q-10 partial
T("IND-OPT-05", "Q-10 predefinito: h) al 5% -> E-RANGE", quote({ ...std, h: 5 }).errors.includes("E-RANGE"), true);
T("IND-OPT-06", "Q-10 'partial': h) al 5% ammessa", quote({ ...std, h: 5, opts: { partial: true } }).errors, []);
// Q-16 noAnnex
const ex = { ...std, extras: [{ category: "C/6", rent: 100 }] };
T("IND-OPT-07", "Q-16 'noAnnex': pertinenza senza riduzione 75% (100x168x0,48% = 80,64 invece di 60,48)", imu({ ...ex, opts: { noAnnex: true } }, 2026, false).units[1].tax, 80.64);
// Q-24 noStack
const r0 = quote({ ...std, items: [], ape: "G", reason: "x" }), r1 = quote({ ...std, items: [], ape: "G", reason: "x", opts: { noStack: true } });
T("IND-OPT-08", "Q-24: minimo ridotto con d=-5 predefinito cumulato; 'noStack' senza cumulo", [r0.min, r1.min], [Math.round(100 * 1.35 * 0.95 * 100) / 100, 135]);
// Q-17 limitExtension: dopo la prima scadenza il canone non supera il massimo 3+2
const p17 = { ...example, years: 8 }; const a = compare(p17).rows.find((x) => x.q.type === "6+2"), b = compare({ ...p17, opts: { limitExtension: true } }).rows.find((x) => x.q.type === "6+2");
T("IND-OPT-09", "Q-17 'limitExtension' riduce il cumulato 6+2 su 8 anni (proroga oltre il 6° anno)", b.total < a.total, true);
console.log(out.map((r) => r.join("\t")).join("\n"));
fs.writeFileSync("opts.tsv", out.map((r) => r.join("\t")).join("\n") + "\n");
