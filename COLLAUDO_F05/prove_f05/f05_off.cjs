const { chromium, devices } = require("playwright");
const fs = require("fs");
const URL = "http://127.0.0.1:4176/PINEROLO_AFFITTI/";
const archive = JSON.parse(fs.readFileSync("../../dist/archivio.json"));
(async () => {
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const ctx = await b.newContext({ ...devices["Pixel 7"], deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(URL + "#fonti");
  await page.locator("footer").filter({ hasText: "Disponibile offline" }).waitFor({ timeout: 30000 });
  await page.waitForTimeout(800);
  for (const n of [/Scarica documenti F01/, /Scarica fonti/]) { await page.getByRole("button", { name: n }).click(); await page.getByRole("status").filter({ hasText: "Download completato" }).first().waitFor({ timeout: 180000 }); }
  await ctx.setOffline(true);
  const paths = Object.keys(archive);
  const got = await page.evaluate(async (ps) => { const o = {}; for (const p of ps) { const r = await fetch("./" + p); const h = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", await r.arrayBuffer())), (x) => x.toString(16).padStart(2, "0")).join(""); o[p] = r.status + ":" + h; } return o; }, paths);
  const bad = paths.filter((p) => got[p] !== "200:" + archive[p].sha256);
  console.log("F05-OFF-05b\tOffline: " + paths.length + " documenti (percorso come nei collegamenti dell'app) con impronta corretta\t" + (bad.length ? "FAIL" : "PASS") + "\t" + bad.join(","));
  const enc = await page.evaluate(async () => { try { return (await fetch("./FONTI/01_comune_pinerolo_accordo_territoriale_2024/All03_Contratto_agevolato_3%2B2.pdf")).status; } catch (e) { return "errore di rete"; } });
  console.log("F05-OFF-08\tStesso file con '+' codificato %2B (non usato dall'app)\tINFO\tstato " + enc);
  // apertura di un PDF come fa l'app (nuova scheda)
  const [pop] = await Promise.all([ctx.waitForEvent("page"), page.evaluate(() => window.open("./FONTI/01_comune_pinerolo_accordo_territoriale_2024/All03_Contratto_agevolato_3+2.pdf", "_blank"))]);
  const r = await pop.waitForLoadState().then(() => pop.url());
  await page.reload(); await page.evaluate(() => (location.hash = "panoramica")); await page.waitForTimeout(1500);
  console.log("F05-OFF-06b\tRicarica offline e Panoramica\t" + ((await page.locator("main").innerText()).includes("506,52") ? "PASS" : "FAIL"));
  // bundle: nessun file del pacchetto di base mancante offline (navigazione 13 sezioni offline)
  const errs = []; page.on("requestfailed", (q) => errs.push(q.url())); page.on("response", (q) => { if (q.status() >= 400) errs.push(q.status() + " " + q.url()); });
  for (const s of ["immobile","superfici","dotazioni","variazioni","canoni","imposte","confronto","documenti","uffici","fonti","scadenze","pratiche"]) { await page.evaluate((k) => (location.hash = k), s); await page.waitForTimeout(600); }
  console.log("F05-OFF-09\tOffline: 13 sezioni senza richieste fallite (moduli caricati in differita)\t" + (errs.length ? "FAIL" : "PASS") + "\t" + errs.slice(0, 3).join(" | "));
  await b.close();
})();
