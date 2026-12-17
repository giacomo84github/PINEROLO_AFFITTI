// Confronta due build reali sulla stessa origine senza toccare l'archivio personale.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
if (!process.env.PREVIOUS_DIST)
  throw Error("Indica la build precedente in PREVIOUS_DIST.");
let root = resolve(process.env.PREVIOUS_DIST);
const current = resolve("dist");
const version = async (path) =>
  (await readFile(join(path, "sw.js"), "utf8")).match(/version="(\w+)"/)[1];
const oldHash = await version(root),
  newHash = await version(current);
assert.notEqual(oldHash, newHash);
const mime = {
  html: "text/html",
  js: "application/javascript",
  css: "text/css",
  json: "application/json",
  geojson: "application/json",
  webp: "image/webp",
  svg: "image/svg+xml",
  woff2: "font/woff2",
  pdf: "application/pdf",
  png: "image/png",
  webmanifest: "application/manifest+json",
};
const prefix = "/PINEROLO_AFFITTI/";
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    if (!path.startsWith(prefix)) throw Error();
    const file = resolve(
      root,
      decodeURIComponent(path.slice(prefix.length)) || "index.html",
    );
    if (!file.startsWith(root + "/") || !(await stat(file)).isFile())
      throw Error();
    res.setHeader(
      "Content-Type",
      mime[extname(file).slice(1)] || "application/octet-stream",
    );
    res.setHeader("Cache-Control", "no-cache");
    res.end(await readFile(file));
  } catch {
    res.writeHead(404);
    res.end();
  }
});
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || undefined,
});
try {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const page = await browser.newPage({
    locale: "it-IT",
    isMobile: true,
    hasTouch: true,
    viewport: { width: 360, height: 800 },
  });
  page.setDefaultTimeout(16000);
  const button = (name) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const url = "http://127.0.0.1:" + server.address().port + prefix;
  const shell = () =>
    page.evaluate(async () =>
      (await caches.keys()).filter((k) => k.startsWith("pinerolo-affitti:")),
    );
  await page.goto(url);
  await expect(page.locator("footer")).toContainText("Disponibile offline");
  if (await button("Apri esempio").count())
    await button("Apri esempio").click();
  await expect(page.locator(".kpi").first()).toContainText("506,52");
  await button("Salva").click();
  await expect(page.locator(".toast")).toContainText("salvata");
  await page.goto(url + "#fonti");
  await page.getByLabel(/Cerca fra/).fill("00_Accordo");
  const path = await page
    .locator('article a[href^="./FONTI/"]')
    .getAttribute("href");
  await button(/Scarica offline .*00_Accordo/).click();
  await expect(button(/Rimuovi .*00_Accordo/)).toBeVisible();
  expect(await shell()).toEqual(["pinerolo-affitti:" + url + ":" + oldHash]);
  root = current;
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    await reg.update();
  });
  await expect
    .poll(shell, { timeout: 16000 })
    .toEqual(["pinerolo-affitti:" + url + ":" + newHash]);
  await page.context().setOffline(true);
  await page.reload();
  await expect(page.locator("main h1")).toHaveText("Regole e fonti");
  await expect(button(/^(Semplice|Avanzata)$/)).toHaveCount(0);
  await page.locator("header .switch").click();
  await button(/Esempio · Piazza/).click();
  await expect(page.locator(".kpi").first()).toContainText("506,52");
  await expect(page.locator("main")).toContainText("Pratica importata");
  const bytes = await page.evaluate(
    async (path) =>
      new Uint8Array(await (await fetch(path)).arrayBuffer()).length,
    path,
  );
  assert.equal(bytes, 289744);
  if (process.env.EVIDENZE_F06)
    await page.screenshot({
      path: join(process.env.EVIDENZE_F06, "Aggiornamento-PWA.png"),
    });
  console.log(
    "OK · cache " +
      oldHash +
      " → " +
      newHash +
      " · un solo guscio attivo · riapertura IndexedDB 506,52 € e accordo di " +
      bytes +
      " byte offline",
  );
} finally {
  await browser.close();
  server.close();
}
