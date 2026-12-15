const { chromium, devices } = require("playwright");
const fs = require("fs");
const OUT = process.env.OUT || "./";
const URL = "http://127.0.0.1:4176/PINEROLO_AFFITTI/";
const res = [];
const T = (id, desc, ok, note = "") => res.push([id, desc, ok ? "PASS" : "FAIL", note]);
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices["Pixel 7"], deviceScaleFactor: 1, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(URL);
  await page.waitForSelector("footer");
  // Manifest e installabilita
  const man = await page.evaluate(async () => {
    const l = document.querySelector('link[rel="manifest"]');
    const m = await (await fetch(l.href)).json();
    const icons = await Promise.all(m.icons.map(async (i) => { const r = await fetch(new URL(i.src, l.href)); return r.status; }));
    return { m, icons, theme: document.querySelector('meta[name="theme-color"]')?.content, viewport: document.querySelector('meta[name="viewport"]')?.content, lang: document.documentElement.lang, title: document.title };
  });
  T("IND-PWA-01", "manifest: name, short_name, start_url, display standalone, icone 192 e 512 raggiungibili", man.m.display === "standalone" && man.m.start_url && man.icons.every((s) => s === 200) && man.m.icons.some((i) => i.sizes === "512x512"), JSON.stringify(man.icons));
  T("IND-PWA-02", "icona maskable presente (consigliata per Android)", man.m.icons.some((i) => (i.purpose || "").includes("maskable")), "purpose assente");
  T("IND-PWA-03", "meta viewport e lang=it", !!man.viewport && man.lang === "it", man.viewport);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null || document.querySelector("footer").innerText.includes("offline"), null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(4000);
  const sw = await page.evaluate(async () => {
    const r = await navigator.serviceWorker.getRegistration();
    const keys = await caches.keys();
    let n = 0; for (const k of keys) n += (await (await caches.open(k)).keys()).length;
    return { scope: r?.scope, active: !!r?.active, keys, n, footer: document.querySelector("footer").innerText };
  });
  T("IND-PWA-04", "service worker attivo con ambito /PINEROLO_AFFITTI/", sw.active && sw.scope.endsWith("/PINEROLO_AFFITTI/"), sw.scope);
  T("IND-PWA-05", "cache offline popolata (>=100 risorse)", sw.n >= 100, String(sw.n) + " risorse");
  // Offline: ricarica e apertura fonti
  await ctx.setOffline(true);
  await page.reload();
  await page.waitForSelector("main");
  const offTxt = await page.locator("main").innerText();
  T("IND-OFF-01", "ricarica offline mostra il calcolo (506,52)", offTxt.includes("506,52"));
  const pdfOff = await page.evaluate(async () => { try { const r = await fetch("./FONTI/01_comune_pinerolo_accordo_territoriale_2024/00_Accordo_Territoriale_Pinerolo_2024.pdf"); return r.status + ":" + (await r.arrayBuffer()).byteLength; } catch (e) { return "ERR " + e.message; } });
  T("IND-OFF-02", "fonte PDF dell'Accordo disponibile offline", pdfOff.startsWith("200"), pdfOff);
  const geoOff = await page.evaluate(async () => { try { const r = await fetch("./zone.geojson"); return r.status; } catch (e) { return "ERR"; } });
  T("IND-OFF-03", "zone.geojson disponibile offline", geoOff === 200, String(geoOff));
  await ctx.setOffline(false);
  // Navigazione per sezione: overflow, pulsanti, etichette, screenshot
  const sections = ["panoramica", "immobile", "superfici", "dotazioni", "variazioni", "canoni", "imposte", "confronto", "documenti", "uffici", "fonti", "scadenze", "pratiche"];
  const small = {}, unlabeled = {}, overflow = [];
  for (const s of sections) {
    await page.evaluate((k) => (location.hash = k), s);
    await page.waitForTimeout(700);
    const info = await page.evaluate(() => {
      const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const tiny = [...document.querySelectorAll("button, a, input[type=checkbox], input[type=radio], select")].filter(vis).filter((e) => { const r = e.getBoundingClientRect(); return r.height < 24 || r.width < 24; }).length;
      const unl = [...document.querySelectorAll("input:not([type=hidden]), select, textarea")].filter(vis).filter((e) => !(e.labels && e.labels.length) && !e.getAttribute("aria-label") && !e.getAttribute("aria-labelledby")).length;
      return { tiny, unl, of: document.documentElement.scrollWidth > window.innerWidth + 1, h1: document.querySelector("main h1")?.innerText };
    });
    small[s] = info.tiny; unlabeled[s] = info.unl; if (info.of) overflow.push(s);
    await page.screenshot({ path: OUT + "shots/" + s + ".png", fullPage: false });
  }
  T("IND-UI-01", "nessuno scorrimento orizzontale a 412 px su 13 sezioni", overflow.length === 0, overflow.join(","));
  T("IND-UI-02", "campi di input con etichetta accessibile", Object.values(unlabeled).every((n) => n === 0), JSON.stringify(unlabeled));
  T("IND-UI-03", "comandi con area di tocco >= 24 px (WCAG 2.5.8)", Object.values(small).every((n) => n === 0), JSON.stringify(small));
  // Esportazioni
  await page.evaluate(() => (location.hash = "panoramica"));
  await page.waitForTimeout(500);
  const dl = async (label, ext) => {
    await page.getByRole("button", { name: "Esporta", exact: true }).click();
    const [d] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: label, exact: true }).click()]);
    const f = OUT + "exports/app." + ext; await d.saveAs(f); return f;
  };
  const pdf = await dl("Riepilogo PDF", "pdf");
  const xls = await dl("Confronto Excel", "xlsx");
  T("IND-EXP-01", "PDF scaricato", fs.statSync(pdf).size > 1000, fs.statSync(pdf).size + " byte");
  T("IND-EXP-02", "XLSX scaricato", fs.statSync(xls).size > 1000, fs.statSync(xls).size + " byte");
  // Zone: pulsanti manuali
  await page.evaluate(() => (location.hash = "immobile"));
  await page.waitForTimeout(800);
  const zbtn = await page.locator(".zone").count();
  T("IND-ZON-01", "tre pulsanti di zona (scelta manuale)", zbtn === 3, String(zbtn));
  T("IND-CON-01", "nessun errore JavaScript in console", errors.length === 0, errors.slice(0, 3).join(" | "));
  // Desktop screenshot
  const d = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  await d.goto(URL); await d.waitForTimeout(1500); await d.screenshot({ path: OUT + "shots/desktop.png" });
  await browser.close();
  fs.writeFileSync(OUT + "browser.tsv", res.map((r) => r.join("\t")).join("\n") + "\n");
  console.log(res.map((r) => r.join("\t")).join("\n"));
})();
