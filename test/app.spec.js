import { test, expect } from "@playwright/test";
import { unzipSync } from "fflate";
test("Pratica, navigazione, salvataggio, esportazioni e avvio offline", async ({
  page,
  context,
}, info) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("./");
  await expect(
    page.getByText("506,52 €", { exact: true }).first(),
  ).toBeVisible();
  await expect(page.locator("footer")).toContainText("Disponibile offline", {
    timeout: 20000,
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("main")).toContainText("506,52");
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const jump = async (key, heading) => {
    console.log("Apro", key);
    await page.evaluate((k) => (window.location.hash = k), key);
    await expect(page.locator("main > .heading h1")).toHaveText(heading);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBeTruthy();
  };
  if (info.project.name.includes("Android")) {
    await btn("Apri menu").click();
    await page.getByRole("link", { name: "Immobile e zona" }).click();
  } else await page.getByText("Modifica immobile").click();
  await jump("immobile", "Immobile e zona");
  await expect(page.locator(".leaflet-image-layer")).toBeVisible();
  for (const [zone, rent] of [
    [2, "455,87"],
    [3, "405,22"],
    [1, "506,52"],
  ]) {
    await page
      .locator(".zone")
      .nth(zone - 1)
      .click();
    await page.locator(".map").click({ position: { x: 130, y: 125 } });
    await expect(page.locator(".zone").nth(zone - 1)).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await jump("panoramica", "Panoramica");
    await expect(page.locator(".kpi").first()).toContainText(rent);
    await jump("immobile", "Immobile e zona");
  }
  await page.getByLabel("Nome pratica").fill("Prova locale");
  await btn("Salva").click();
  await expect(page.getByRole("status")).toContainText("salvata");
  await page.reload();
  await jump("pratiche", "Le mie pratiche");
  await page.getByRole("button", { name: /Prova locale/ }).click();
  await expect(page.locator("header")).toContainText("Prova locale");
  for (const [key, title] of Object.entries({
    superfici: "Superfici",
    dotazioni: "Dotazioni",
    variazioni: "Maggiorazioni e riduzioni",
    canoni: "Canoni",
    imposte: "Imposte e residenza",
    confronto: "Confronto economico",
    documenti: "Documenti",
    uffici: "Uffici e associazioni",
    fonti: "Regole e fonti",
    scadenze: "Scadenzario",
  })) {
    await jump(key, title);
    if (key === "uffici") {
      await page
        .getByRole("combobox", { name: "Comune", exact: true })
        .selectOption("");
      await expect(page.locator("main")).toContainText("33 risultati");
    }
  }
  const get = async (name, ext) => {
    console.log("Scarico", name);
    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 10000 }),
      btn(name).click(),
    ]);
    if (process.env.SAMPLE_DIR)
      await download.saveAs(process.env.SAMPLE_DIR + "/app." + ext);
    return (await download.createReadStream())
      .toArray()
      .then((a) => Buffer.concat(a));
  };
  expect((await get("Calendario .ics", "ics")).toString()).toContain(
    "BEGIN:VEVENT",
  );
  for (const [label, ext] of [
    ["Riepilogo PDF", "pdf"],
    ["Confronto Excel", "xlsx"],
    ["Backup JSON", "json"],
  ]) {
    await btn("Esporta").click();
    const content = await get(label, ext);
    if (ext === "pdf") expect(content.toString("ascii", 0, 4)).toBe("%PDF");
    if (ext === "xlsx")
      expect(
        new TextDecoder().decode(
          unzipSync(content)["xl/worksheets/sheet2.xml"],
        ),
      ).toContain("5107.54");
    if (ext === "json") expect(JSON.parse(content).name).toBe("Prova locale");
  }
  await jump("panoramica", "Panoramica");
  await btn("Nuova pratica").click();
  await expect(page.getByLabel("Nome pratica")).toHaveValue("Nuova pratica");
  expect(errors).toEqual([]);
});
test("Da pratica vuota a calcolo e ripristino JSON", async ({ page }) => {
  await page.goto("./");
  await page.getByText("Nuova pratica", { exact: true }).click();
  await page.getByLabel("Nome pratica").fill("Via di prova");
  await page.locator(".z2").click();
  await page.getByLabel("Rendita abitazione").fill("500");
  await page.getByText("Continua con le superfici").click();
  await page.getByLabel("Alloggio netto").fill("90");
  await page.getByText("Scegli le dotazioni").click();
  await page.getByText("Verifica maggiorazioni e riduzioni").click();
  await page.getByText("Calcola i canoni").click();
  await expect(
    page.locator("tbody").first().getByRole("row").first(),
  ).toContainText("256,50");
  await page.getByRole("button", { name: "Esporta", exact: true }).click();
  const [dl] = await Promise.all([
    page.waitForEvent("download"),
    page.getByText("Backup JSON").click(),
  ]);
  await page.reload();
  await page.locator(".switch").click();
  await page.locator("input[type=file]").setInputFiles(await dl.path());
  await expect(page.locator(".hero")).toContainText("Via di prova");
  await expect(page.locator(".kpi").first()).toContainText("256,50");
});
