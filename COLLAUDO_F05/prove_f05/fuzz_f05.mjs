// Prove indipendenti F03: motore di riferimento scritto dalla specifica F01, non dal codice Codex.
import { blank, surfaces, score, quote, K } from "../../src/model.js";
// aritmetica esatta su interi (centesimi)
const ci = (x) => Math.round(Number(x) * 100); // input con al massimo 2 decimali: esatto
const mulc = (a, b) => Math.floor((ci(a) * ci(b) + 50) / 100) / 100; // a*b arrotondato half-up a 2 decimali (positivi)
const R = (x) => x;
const c2 = (x) => Math.round(x * 100) / 100;
// Riferimento a centesimi interi per evitare errori binari
const cents = (x) => Math.round(Number(x) * 100);
function refConv(p) {
  const f = { A: 1, Mh: 1, Ml: 0.25, B: 0.8, C: 0.25, So: 0.25, Ba: 0.25, Te: 0.25, Pc: 0, Ve: 0, altro: 0 };
  let tot = 0;
  for (const [k, v] of Object.entries(f)) tot += ci(mulc(+p[k], v));
  const sc = Math.min(ci(mulc(+p.Sc, 0.1)), ci(+p.A) + ci(+p.Mh) + ci(+p.Ml));
  return (tot + sc) / 100;
}
function refMagg(s) {
  if (s <= 41) return mulc(s, 1.3);
  if (s <= 51) return mulc(s, 1.25);
  if (s <= 67) return mulc(s, 1.2);
  if (s <= 80) return 80.4;
  return s;
}
const TAB = { "3+2": [[5, 4.5, 4], [4.5, 4, 3.5], [4, 3.5, 3]], "4+2": [[5.1, 4.6, 4.1], [4.6, 4.1, 3.6], [4.1, 3.6, 3.1]], "5+2": [[5.2, 4.7, 4.2], [4.7, 4.2, 3.7], [4.2, 3.7, 3.2]], "6+2": [[5.3, 4.8, 4.3], [4.8, 4.3, 3.8], [4.3, 3.8, 3.3]] };
const VMIN = [2.5, 2, 1.5];
let seed = 12345;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const ITEMS = ["1a", "2", "3", "4b", "5a", "6a", "8", "9", "10", "11", "12", "13", "14", "16", "18", "20"];
let fails = [], n = 0;
for (let t = 0; t < 20000; t++) {
  const p = { ...blank, sign: "2026-03-01", start: "2026-03-01", cert: "two", documented: true, waiver: true, substitute: true,
    A: +(rnd() * 140 + 15).toFixed(2), Mh: rnd() < .2 ? +(rnd() * 30).toFixed(1) : 0, Ml: rnd() < .2 ? +(rnd() * 20).toFixed(1) : 0,
    B: rnd() < .4 ? +(rnd() * 20).toFixed(1) : 0, C: rnd() < .4 ? +(rnd() * 10).toFixed(1) : 0, Ba: rnd() < .5 ? +(rnd() * 15).toFixed(1) : 0,
    Sc: rnd() < .2 ? +(rnd() * 300).toFixed(0) : 0, zone: pick([1, 2, 3]), ape: pick(["A4", "B", "D", "G", "Assente"]),
    items: ITEMS.filter(() => rnd() < .35), baths: rnd() < .25 ? Math.floor(rnd() * 3) + 1 : 0, opts: {} };
  const type = pick(["3+2", "4+2", "5+2", "6+2"]);
  const conv = refConv(p), mq = refMagg(conv);
  const a = surfaces(p), s = score(p);
  const ok14 = p.items.includes("14") && p.items.includes("13");
  const bad = (p.items.includes("14") && !p.items.includes("13")) || (p.baths > 0 && !ok14);
  const P = (p.baths > 0 && ok14 ? p.baths * 0.5 : 0) + p.items.filter((k) => k !== "14" || ok14).reduce((x, k) => x + ({ "1a": 1, 2: 1, 3: 1, "4b": 1, "5a": 1, "6a": 1, 8: .5, 9: 1, 10: 1, 11: 1, 12: 1, 13: .5, 14: 1, 16: .5, 18: 1, 20: 1 })[k], 0);
  const band = P >= 6 ? 1 : P >= 4.5 ? 2 : 3;
  const top = TAB[type][p.zone - 1][band - 1], floor = VMIN[band - 1];
  const dneg = ["G", "Assente"].includes(p.ape) ? -5 : 0;
  const expMin = mulc(mulc(mq, floor), 1 + dneg / 100);
  const expMaxNoBonus = R(mq * top);
  const q = quote(p, type, a, s);
  n++;
  const got = [a.conv, a.mq, s.P, s.band, q.top, q.min, q.calc, q.errors.includes("E-SERVIZI")];
  const exp = [conv, mq, P, band, top, expMin, mulc(mulc(mq, top), 1 + dneg / 100), bad];
  if (JSON.stringify(got) !== JSON.stringify(exp)) fails.push({ p: { A: p.A, Mh: p.Mh, Ml: p.Ml, B: p.B, C: p.C, Ba: p.Ba, Sc: p.Sc, ape: p.ape }, type, got, exp });
}
let nb = 0; seed = 12345; console.log("FUZZ casi", n, "difformi", fails.length);
console.log(JSON.stringify(fails.slice(0, 5)));
