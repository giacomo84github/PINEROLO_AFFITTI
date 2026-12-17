// Prove sui byte estratti dall'APK. Qui la porta di scrittura è simulata,
// l'installazione e il selettore di destinazione si provano anche su Android.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { unzipSync } from "fflate";
import { chromium, expect } from "@playwright/test";
import sources from "./sources.json" with { type: "json" };
const apk = unzipSync(
  readFileSync(process.argv[2] || "android/build/Pinerolo-Affitti.apk"),
);
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const index = JSON.parse(Buffer.from(apk["assets/www/archivio.json"]));
assert.equal(hash(apk["assets/www/archivio.json"]), sources.sha256);
assert.equal(Object.keys(index).length, 86);
assert.ok(apk["classes.dex"] && apk["AndroidManifest.xml"]);
assert.ok(
  !Object.keys(apk).some((p) =>
    /\/(FONTI|DOCUMENTAZIONE)\/|\.(p12|jks|keystore)$/.test(p),
  ),
);
const origin = "https://appassets.androidplatform.net";
const mime = {
  html: "text/html",
  js: "text/javascript",
  css: "text/css",
  json: "application/json",
  geojson: "application/json",
  webp: "image/webp",
  svg: "image/svg+xml",
  png: "image/png",
  woff2: "font/woff2",
  webmanifest: "application/manifest+json",
};
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || undefined,
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 824 },
    isMobile: true,
    hasTouch: true,
    locale: "it-IT",
    geolocation: { latitude: 44.8827029, longitude: 7.3196319 },
    permissions: ["geolocation"],
  });
  page.setDefaultTimeout(10000);
  const errors = [],
    network = [],
    saved = [];
  let corrupt = false;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    const path = decodeURIComponent(url.pathname);
    if (url.origin === origin) {
      const asset = apk["assets/www" + path];
      if (!asset) {
        errors.push("Risorsa mancante " + path);
        return route.abort();
      }
      return route.fulfill({
        body: Buffer.from(asset),
        contentType: mime[path.split(".").at(-1)],
        headers: {
          "Content-Security-Policy":
            "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://tile.openstreetmap.org; font-src 'self'; connect-src 'self' https://raw.githubusercontent.com https://photon.komoot.io; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-src 'none'; object-src 'none'",
        },
      });
    }
    network.push(url.href);
    const file = decodeURIComponent(url.href.slice(sources.base.length));
    if (!url.href.startsWith(sources.base) || !Object.hasOwn(index, file)) {
      errors.push("Richiesta inattesa " + url.href);
      return route.abort();
    }
    return route.fulfill({
      body: corrupt ? Buffer.from("errore") : readFileSync(file),
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  });
  let file = null;
  await page.exposeFunction("writeBlock", (data) => {
    if (!file) {
      file = { ...JSON.parse(data), chunks: [], used: 0 };
      return false;
    }
    const bytes = Buffer.from(data, "base64");
    assert.ok(bytes.length <= 96 * 1024);
    file.used += bytes.length;
    file.chunks.push(bytes);
    if (file.used === file.size) {
      saved.push({ name: file.name, bytes: Buffer.concat(file.chunks) });
      file = null;
      return true;
    }
    return false;
  });
  async function connect() {
    await page.evaluate(() => {
      const pair = new MessageChannel();
      pair.port1.onmessage = async ({ data }) => {
        if (await window.writeBlock(data)) pair.port1.postMessage("ok");
      };
      window.dispatchEvent(
        new MessageEvent("message", {
          data: "pinerolo:files",
          ports: [pair.port2],
        }),
      );
      window.testPort = pair.port1;
    });
  }
  async function expectFile(trigger, name) {
    const from = saved.length;
    await trigger();
    await expect.poll(() => saved.length, { timeout: 20000 }).toBe(from + 1);
    const last = saved.at(-1);
    assert.equal(last.name, name);
    return last.bytes;
  }
  const jump = async (key) => {
    await page.evaluate((hash) => (location.hash = hash), key);
    await page.waitForSelector("main h1");
  };
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto(origin + "/index.html");
  await connect();
  // Prova anche il caso con pochi elementi prima di aprire la pratica di esempio.
  const go = async (k) => {
    await jump(k);
    await expect(
      page.locator("nav a[aria-current=page]").first(),
    ).toHaveAttribute("href", "#" + k);
  };
  const field = (s) => page.getByLabel(s).first();
  for (const width of [320, 360, 390, 430]) {
    await page.setViewportSize({ width, height: 820 });
    await button("Nuova pratica").click();
    const scope = page
      .locator("details")
      .filter({ hasText: "Verifica l’ambito della locazione" });
    await scope.locator("summary").click();
    const questions = scope
      .locator("select")
      .filter({ has: page.locator('option[value="yes"]') });
    await expect(questions).toHaveCount(3);
    for (const q of await questions.all()) {
      await expect(q).toHaveValue("yes");
      await q.selectOption("no");
      await expect(scope.getByRole("alert")).toContainText(
        "cedolare secca al 10%",
      );
      await q.selectOption("yes");
    }
    await scope.locator("summary").click();
    await field(/Via e numero civico/).fill("Piazza Vittorio Veneto 1");
    await button("Cerca indirizzo").click();
    await expect(page.locator(".leaflet-overlay-pane path")).toBeVisible();
    await expect(page.locator(".zone[aria-pressed=true]")).toHaveCount(0);
    await page.locator(".z0").click();
    await go("superfici");
    await page.setViewportSize({ width, height: 340 });
    const input = field(/Abitazione, esclusi/);
    await input.tap();
    await page.keyboard.type("76,50", { delay: 40 });
    await expect(input).toHaveValue("76,50");
    await expect(page.locator("main")).not.toContainText(
      /Variazione del punteggio|Variazione mensile|Variazione annuale/,
    );
    await expect(input).toBeInViewport();
    await page.setViewportSize({ width, height: 820 });
    await go("dotazioni");
    await field(/Quale classe indica/).selectOption("C");
    await field(/Come viene affittato/).selectOption("none");
    await go("variazioni");
    await field(/mensilità di deposito/).fill("2");
    await field(/È prevista una fideiussione/).selectOption("no");
    await field(/Richiedi altre garanzie/).selectOption("no");
    await field(/Concedi il recesso/).selectOption("no");
    await go("imposte");
    await field(/Rendita catastale dell’abitazione/).fill("670,50");
    const requirements = page.locator(".taxRequirements");
    await expect(requirements).toHaveCount(3);
    await expect(requirements.nth(1)).toContainText("0,765%");
    await expect(requirements.nth(2)).toContainText("0,36%");
    for (const text of [
      /rinunciato agli aumenti/,
      /residenza e la dimora/,
      /presentato al Comune/,
    ])
      await expect(field(text)).toHaveValue("yes");
    await field(/residenza e la dimora/).selectOption("no");
    await expect(requirements.nth(2).getByRole("alert")).toContainText(
      "0,765%",
    );
    await field(/residenza e la dimora/).selectOption("yes");
    const mode = field(/Attestazione di congruità/);
    await expect(mode).toHaveValue("planned");
    await mode.selectOption("one");
    await expect(page.locator(".certEffect")).toContainText(
      "benefici nazionali",
    );
    await mode.selectOption("none");
    await expect(page.locator(".certEffect")).toContainText("21%");
    await mode.selectOption("planned");
    await expect(page.locator(".costs input").first()).toBeHidden();
    await expect(page.locator(".footNav a")).toHaveCount(2);
    await go("canoni");
    await expect(
      page
        .locator(".contractCards .card")
        .first()
        .locator(":scope > .pair span"),
    ).toHaveText(["Canone minimo", "Canone massimo", "Canone potenziale"]);
    await button("Come posso aumentare il canone?").click();
    await expect(page.locator(".optimizer input")).toHaveCount(0);
    const delta = page
      .locator(".optimizer > article")
      .filter({ hasText: "Concedi il recesso libero" });
    await expect(delta).toHaveCount(1);
    await expect(delta).toContainText("Incremento netto annuo");
    await expect(delta).toContainText("86,84");
    await expect(delta).not.toContainText("Assenza di garanzie");
    await expect(delta).toContainText("8,04");
    await delta.evaluate((v) => v.scrollIntoView({ block: "start" }));

    await go("variazioni");
    await expect(field(/mensilità di deposito/)).toHaveValue("2");
    await expect(field(/Concedi il recesso/)).toHaveValue("no");
    await button("Salva").click();
    await expect(page.locator(".toast")).toContainText("salvata");
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    console.log(
      "OK · APK estratto · " +
        width +
        " px · avvio vuoto, tre risposte con avvisi, sole metrature, tre canoni, ipotesi IMU, decimali, firme, suggerimenti automatici, 8,04 €/mese e 86,84 €/anno netti, salvataggio",
    );
    await page.goto(origin + "/index.html");
    await page.reload();
    await connect();
  }
  await page.setViewportSize({ width: 390, height: 824 });
  await button("Apri esempio").click();
  await expect(page.locator("footer")).toContainText("Disponibile offline");
  await expect(page.locator(".kpi").first()).toContainText("506,52");
  for (const key of [
    "immobile",
    "superfici",
    "dotazioni",
    "variazioni",
    "canoni",
    "imposte",
    "confronto",
    "documenti",
    "uffici",
    "fonti",
    "scadenze",
    "pratiche",
    "panoramica",
  ]) {
    await jump(key);
    await expect(
      page.locator('nav a[aria-current="page"]').first(),
    ).toHaveAttribute("href", "#" + key);
    await expect(page.locator("main > .heading h1")).toBeVisible();
    if (key === "confronto") {
      const pairs = page
        .locator(".contractCards .card")
        .first()
        .locator(".pair");
      await expect(pairs.nth(1)).toContainText("647,23");
      await expect(pairs.nth(2)).toContainText("425,63");
      await expect(pairs.nth(3)).toContainText("Netto annuale");
      await expect(page.locator("main")).not.toContainText(
        /Netto e movimenti|Netto se i benefici|Flusso di cassa/,
      );
    }
  }
  assert.equal(network.length, 0);
  assert.equal(
    await page.evaluate(
      async () => (await navigator.serviceWorker.getRegistrations()).length,
    ),
    0,
  );
  console.log(
    "OK · 13 sezioni, netto ed equivalente 4+4 senza rete né service worker",
  );
  for (const [label, name] of [
    ["Riepilogo PDF", "pinerolo-affitti.pdf"],
    ["Confronto Excel", "confronto.xlsx"],
    ["Backup JSON", "pratica.json"],
  ]) {
    await button("Esporta").click();
    const data = await expectFile(() => button(label).click(), name);
    if (name.endsWith(".pdf"))
      assert.equal(data.toString("ascii", 0, 4), "%PDF");
    if (name.endsWith(".xlsx"))
      assert.ok(unzipSync(data)["xl/worksheets/sheet1.xml"]);
    if (name.endsWith(".json")) assert.equal(JSON.parse(data).zone, 1);
  }
  await jump("scadenze");
  assert.match(
    (
      await expectFile(() => button("Calendario .ics").click(), "scadenze.ics")
    ).toString(),
    /BEGIN:VEVENT/,
  );
  console.log("OK · PDF, Excel, JSON e iCalendar trasmessi integralmente");
  await jump("immobile");
  await button("Annulla scelta della zona").click();
  await button("GPS").click();
  await expect(page.getByLabel("Latitudine")).toHaveValue("44,8827029");
  await expect(page.locator(".zone[aria-pressed=true]")).toHaveCount(0);
  await page.locator(".z2").click();
  await page.getByLabel("Nome pratica").fill("Test APK");
  await button("Salva").click();
  await expect(page.getByRole("status")).toContainText("salvata");
  await page.reload();
  await connect();
  await jump("pratiche");
  await expect(page.locator("main")).toContainText(
    "Android · App e dati offline",
  );
  await page.getByRole("button", { name: /Test APK/ }).click();
  await expect(page.locator(".kpi").first()).toContainText("405,22");
  await jump("pratiche");
  await page.locator("input[type=file]").setInputFiles({
    name: "pratica.json",
    mimeType: "application/json",
    buffer: saved[2].bytes,
  });
  await expect(page.locator(".kpi").first()).toContainText("506,52");
  assert.equal(network.length, 0);
  console.log(
    "OK · punto GPS, Area 3 manuale, salvataggio, riapertura e ripristino JSON",
  );
  await jump("fonti");
  await expect(page.locator("main")).toContainText("0 di 77 fonti");
  const mapPath = Object.keys(index).find((n) => n.endsWith("All00_Mappa.pdf"));
  await page.getByLabel(/Cerca fra/).fill("All00_Mappa");
  const link = page.getByRole("link", { name: "All00_Mappa.pdf" });
  corrupt = true;
  await link.click();
  await expect(page.locator(".toast")).toContainText("File diverso");
  assert.equal(saved.length, 4);
  corrupt = false;
  await page
    .getByRole("button", { name: /Scarica offline .*All00_Mappa/ })
    .click();
  await expect(page.locator("main")).toContainText("1 di 77 fonti");
  const requests = network.length;
  const bytes = await expectFile(() => link.click(), "All00_Mappa.pdf");
  assert.equal(hash(bytes), index[mapPath].sha256);
  assert.equal(network.length, requests);
  await page
    .getByRole("button", { name: "Rimuovi tutte le copie offline" })
    .click();
  await expect(page.locator("main")).toContainText("0 di 77 fonti");
  console.log(
    "OK · rifiuto file alterato, salvataggio e rimozione offline, SHA-256 della mappa da 7,5 MB",
  );
  await page.getByLabel(/Cerca fra/).fill("");
  await page.getByRole("button", { name: /^Scarica documenti F01/ }).click();
  await expect(page.locator("main")).toContainText("9 di 9 documenti F01", {
    timeout: 30000,
  });
  await page.getByRole("button", { name: /^Scarica fonti/ }).click();
  await expect(page.locator("main")).toContainText("77 di 77 fonti", {
    timeout: 60000,
  });
  const cached = await page.evaluate(async () => {
    const cache = await caches.open(
      "pinerolo-fonti:" + new URL("./", document.baseURI).href,
    );
    const entries = await cache.keys();
    for (const entry of entries) {
      const response = await cache.match(entry);
      const digest = new Uint8Array(
        await crypto.subtle.digest("SHA-256", await response.arrayBuffer()),
      );
      if (
        new URL(entry.url).searchParams.get("sha256") !==
        Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("")
      )
        return 0;
    }
    return entries.length;
  });
  assert.equal(cached, 86);
  const completed = network.length;
  await page.reload();
  await connect();
  await page.getByLabel(/Cerca fra/).fill("All03_Contratto");
  const plus = Object.keys(index).find((n) => n.endsWith("3+2.pdf"));
  const doc = await expectFile(
    () => page.getByRole("link", { name: /All03_Contratto/ }).click(),
    plus.split("/").at(-1),
  );
  assert.equal(hash(doc), index[plus].sha256);
  assert.equal(network.length, completed);
  assert.deepEqual(errors, []);
  console.log(
    "OK · 86 documenti verificati nella cache e apertura offline del 3+2 dopo il riavvio",
  );
} finally {
  await browser.close();
}
