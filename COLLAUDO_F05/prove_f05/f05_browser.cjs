const { chromium, devices } = require("playwright");
const fs = require("fs"), crypto = require("crypto");
const URL = "http://127.0.0.1:4176/PINEROLO_AFFITTI/";
const res = []; const T = (id, d, ok, note = "") => res.push([id, d, ok ? "PASS" : "FAIL", note]);
const archive = JSON.parse(fs.readFileSync("../../dist/archivio.json"));
(async () => {
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const ctx = await b.newContext({ ...devices["Pixel 7"], deviceScaleFactor: 1, geolocation: { latitude: 44.8827029, longitude: 7.3196319 }, permissions: ["geolocation"], acceptDownloads: true });
  const page = await ctx.newPage();
  const reqs = []; page.on("request", (r) => reqs.push(r.url()));
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto(URL);
  await page.locator("footer").filter({ hasText: "Disponibile offline" }).waitFor({ timeout: 30000 });
  for (const s of ["panoramica","immobile","superfici","dotazioni","variazioni","canoni","imposte","confronto","documenti","uffici","fonti","scadenze","pratiche"]) { await page.evaluate((k) => (location.hash = k), s); await page.waitForTimeout(500); }
  const heavy = reqs.filter((u) => /\/(FONTI|DOCUMENTAZIONE)\//.test(u));
  T("F05-OFF-01", "Avvio e navigazione delle 13 sezioni senza scaricare FONTI o DOCUMENTAZIONE", heavy.length === 0, heavy.length + " richieste");
  const c = await page.evaluate(async () => { const out = {}; for (const k of await caches.keys()) { let n = 0, by = 0; for (const r of await (await caches.open(k)).keys()) { n++; const x = await (await caches.open(k)).match(r); by += (await x.arrayBuffer()).byteLength; } out[k.split(":")[0]] = [n, by]; } return out; });
  T("F05-OFF-02", "Cache di base: 22 risorse, circa 4 MB", c["pinerolo-affitti"] && c["pinerolo-affitti"][0] === 22 && c["pinerolo-affitti"][1] < 5e6, JSON.stringify(c));
  // Download gruppo documenti F01 via interfaccia
  await page.evaluate(() => (location.hash = "fonti")); await page.waitForTimeout(800);
  const btn = page.getByRole("button", { name: /Scarica documenti F01/ });
  T("F05-OFF-03", "Pulsante di download del gruppo con dimensione", await btn.count() === 1, (await btn.textContent()) || "");
  await btn.click();
  await page.getByRole("status").filter({ hasText: "Download completato" }).first().waitFor({ timeout: 60000 });
  const btnF = page.getByRole("button", { name: /Scarica fonti/ });
  const labelF = await btnF.textContent();
  await btnF.click();
  await page.getByRole("status").filter({ hasText: "Download completato" }).first().waitFor({ timeout: 180000 });
  T("F05-OFF-04", "Download di tutte le fonti con conferma", true, labelF);
  await ctx.setOffline(true);
  // Verifica SHA-256 offline di tutti gli 86 documenti
  const paths = Object.keys(archive);
  const got = await page.evaluate(async (ps) => { const o = {}; for (const p of ps) { try { const r = await fetch("./" + p.split("/").map(encodeURIComponent).join("/")); const buf = await r.arrayBuffer(); const h = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", buf)), (b) => b.toString(16).padStart(2, "0")).join(""); o[p] = r.status + ":" + h; } catch (e) { o[p] = "ERR"; } } return o; }, paths);
  const badSha = paths.filter((p) => got[p] !== "200:" + archive[p].sha256);
  T("F05-OFF-05", "Offline: " + paths.length + " documenti serviti dalla cache con impronta corretta", badSha.length === 0, badSha.slice(0, 3).join(", "));
  await page.reload(); await page.waitForTimeout(1500);
  T("F05-OFF-06", "Ricarica offline dell'app con documenti salvati", (await page.locator("main").innerText()).includes("506,52"));
  // Rimozione
  await page.evaluate(() => (location.hash = "fonti")); await page.waitForTimeout(800);
  await page.getByRole("button", { name: "Rimuovi tutte le copie offline" }).click();
  await page.getByRole("status").filter({ hasText: "rimosse" }).first().waitFor({ timeout: 30000 });
  const after = await page.evaluate(async () => (await fetch("./FONTI/01_comune_pinerolo_accordo_territoriale_2024/All01_Tabella_valori_canone.pdf")).status);
  T("F05-OFF-07", "Dopo la rimozione, offline il documento non è più disponibile (503) e l'app resta utilizzabile", after === 503 && (await page.locator("main").innerText()).length > 0, String(after));
  await ctx.setOffline(false);
  // A-01: nuova pratica, GPS all'ospedale
  await page.evaluate(() => (location.hash = "panoramica")); await page.waitForTimeout(500);
  await page.getByRole("button", { name: "Nuova pratica" }).first().click(); await page.waitForTimeout(500);
  await page.evaluate(() => (location.hash = "immobile")); await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "GPS" }).click(); await page.waitForTimeout(1500);
  const pressed = await page.locator(".zone[aria-pressed=true]").count();
  const lat = await page.getByLabel("Latitudine").inputValue();
  T("F05-ZON-UI-01", "GPS all'ospedale: punto impostato, nessuna zona selezionata", pressed === 0 && lat.startsWith("44.88270"), "lat " + lat);
  const txt = await page.locator("main").innerText();
  T("F05-ZON-UI-02", "Nessuna 'Area indicativa' né distanza dal confine mostrate", !/Area indicativa|dal confine colorato|Proposta prudente/.test(txt));
  await page.locator(".map").click({ position: { x: 150, y: 120 } }); await page.waitForTimeout(500);
  T("F05-ZON-UI-03", "Tocco sulla carta: nessuna zona selezionata", (await page.locator(".zone[aria-pressed=true]").count()) === 0);
  await page.evaluate(() => (location.hash = "canoni")); await page.waitForTimeout(800);
  const can = await page.locator("main").innerText();
  T("F05-ZON-UI-04", "Canoni senza zona: indicazione 'Zona da scegliere'", /Zona da scegliere/.test(can));
  await page.screenshot({ path: "shots/f05_canoni_senza_zona.png" });
  await page.evaluate(() => (location.hash = "immobile")); await page.waitForTimeout(800);
  await page.locator(".zone").nth(1).click();
  T("F05-ZON-UI-05", "Scelta manuale Area 2 registrata", (await page.locator(".zone").nth(1).getAttribute("aria-pressed")) === "true");
  await page.screenshot({ path: "shots/f05_zona.png" });
  T("F05-CON-01", "Nessun errore JavaScript", errs.length === 0, errs.join(" | "));
  await b.close();
  fs.writeFileSync("f05_browser.tsv", res.map((r) => r.join("\t")).join("\n") + "\n");
  console.log(res.map((r) => r.join("\t")).join("\n"));
})();
