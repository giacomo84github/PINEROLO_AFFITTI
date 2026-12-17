import { test, expect } from "@playwright/test";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const view = async (page, key, title) => {
  await page.evaluate((hash) => {
    location.hash = hash;
  }, key);
  await expect(page.locator("main > .heading h1")).toHaveText(title);
};

test("A-01, A-02 · GPS all’ospedale, coordinate e tocco non attribuiscono la zona", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 44.8827029, longitude: 7.3196319 });
  await page.goto("./");
  await page.getByRole("button", { name: "Apri esempio" }).click();
  await view(page, "immobile", "Immobile e zona");
  await page.getByText("Annulla scelta della zona").click();
  const selected = page.locator(".zone[aria-pressed=true]");
  await page.getByRole("button", { name: "GPS" }).click();
  await expect(page.getByLabel("Latitudine")).toHaveValue("44,8827029");
  await expect(page.locator(".leaflet-overlay-pane path")).toBeVisible();
  await expect(selected).toHaveCount(0);
  await expect(page.locator("main")).toContainText("confini digitalizzati");
  await expect(page.locator("main")).not.toContainText(
    /Area indicativa|Proposta prudente|simulata Area/,
  );
  await view(page, "canoni", "Canoni");
  await expect(page.locator("main")).toContainText(
    "Scegli la zona sulla carta",
  );
  await expect(page.locator("main")).not.toContainText("405,22");
  await view(page, "variazioni", "Condizioni contrattuali");
  await expect(page.locator("main")).toContainText(
    "Scegli la zona sulla carta",
  );
  await view(page, "immobile", "Immobile e zona");
  await page.getByLabel("Latitudine").fill("44.8864339");
  await page.getByLabel("Longitudine").fill("7.3331671");
  await page.locator(".map").click({ position: { x: 144, y: 121 } });
  await expect(selected).toHaveCount(0);
  await page.locator(".z1").click();
  await page.getByRole("button", { name: "GPS" }).click();
  await expect(page.getByLabel("Latitudine")).toHaveValue("44,8827029");
  await expect(selected).toContainText("Semicentro");
  await page.getByText("Cancella punto").click();
  await expect(page.locator(".leaflet-overlay-pane path")).toHaveCount(0);
  await expect(selected).toContainText("Semicentro");
  await view(page, "canoni", "Canoni");
  const row = page.locator("main");
  await page.getByText("Come si calcola il 3+2?").click();
  await expect(row).toContainText("4,50");
  await expect(row).toContainText("455,87");
  await view(page, "immobile", "Immobile e zona");
  await page.getByText("Annulla scelta della zona").click();
  await expect(selected).toHaveCount(0);
  await view(page, "canoni", "Canoni");
  await expect(row).toContainText("Scegli la zona sulla carta");
  await expect(row).not.toContainText("455,87");
});

test("A-06 · i controlli si abilitano in sequenza e si azzerano a cascata", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Apri esempio" }).click();
  await view(page, "dotazioni", "Dotazioni");
  const services = page.getByLabel(/Quanti servizi/);
  await expect(services).toHaveValue("1");
  await services.selectOption("4");
  await expect(page.locator(".quality")).toContainText("10,0");
  await services.selectOption("0");
  // Perso il bagno, il motore preferisce il punto cucina al +5% per conservare i 9 elementi.
  await expect(page.locator(".quality")).toContainText("8,5");
  await expect(page.getByRole("button", { name: "Avanzata" })).toHaveCount(0);
  await expect(services).toHaveValue("0");
  await services.selectOption("2");
  await expect(page.locator(".quality")).toContainText("9,0");
  await services.selectOption("1");
  await expect(page.locator(".quality")).toContainText("8,0");
});

test("A-08 · collegamenti, comandi e accessibilità nelle 13 sezioni", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.goto("./");
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  for (const [key, title] of Object.entries({
    panoramica: "Panoramica",
    immobile: "Immobile e zona",
    superfici: "Superfici",
    dotazioni: "Dotazioni",
    variazioni: "Condizioni contrattuali",
    canoni: "Canoni",
    imposte: "Imposte e guadagno netto",
    confronto: "Confronto economico",
    documenti: "Documenti e stipula",
    uffici: "Uffici e associazioni",
    fonti: "Regole e fonti",
    scadenze: "Scadenzario",
    pratiche: "Le mie pratiche",
  })) {
    await view(page, key, title);
    if (key === "uffici") await page.locator(".marker").first().waitFor();
    if (key === "fonti") await page.getByLabel(/Cerca fra/).fill("FONTI/");
    const issues = await page.evaluate(async () => {
      await document.fonts.ready;
      const small = [
        ...document.querySelectorAll(
          'button,a,input[type="checkbox"],select,summary',
        ),
      ]
        .filter((el) => {
          const { height, width } = el.getBoundingClientRect();
          return height && width && (height < 24 || width < 24);
        })
        .map((el) => el.outerHTML.slice(0, 120));
      const { violations } = await window.axe.run(document, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
        },
      });
      return {
        small,
        overflow: document.documentElement.scrollWidth > innerWidth,
        violations: violations.map((v) => [
          v.id,
          v.nodes.slice(0, 3).map((n) => n.target),
        ]),
      };
    });
    expect(issues, key).toEqual({ small: [], overflow: false, violations: [] });
  }
});

test("A-09, A-12 · avvio leggero, download singolo, pacchetti, verifica e rimozione offline", async ({
  page,
  context,
}) => {
  test.setTimeout(90000);
  const requests = [];
  context.on("request", (r) => {
    if (/\/(FONTI|DOCUMENTAZIONE)\//.test(r.url())) requests.push(r.url());
  });
  await page.goto("./#fonti");
  await expect(page.locator("footer")).toContainText("Disponibile offline", {
    timeout: 20000,
  });
  const count = async (n) =>
    expect(
      page.getByText(n + " di 77 fonti disponibili", { exact: true }),
    ).toBeVisible({ timeout: 30000 });
  await count(0);
  expect(requests).toEqual([]);
  const shell = await page.evaluate(async () => {
    const keys = await caches.keys();
    const cache = await caches.open(
      keys.find((k) => k.startsWith("pinerolo-affitti:")),
    );
    const items = await cache.keys();
    let bytes = 0;
    for (const req of items)
      bytes += (await (await cache.match(req)).arrayBuffer()).byteLength;
    return { bytes, count: items.length, paths: items.map((r) => r.url) };
  });
  expect(shell.bytes).toBeLessThan(5e6);
  expect(
    shell.paths.filter((path) => /\/(FONTI|DOCUMENTAZIONE)\//.test(path)),
  ).toEqual([]);
  console.log("Cache iniziale", shell.count, shell.bytes, "byte");
  const search = page.getByLabel(/Cerca fra/);
  await search.fill("FONTI/");
  await expect(page.getByRole("link", { name: /Sito ufficiale/ })).toHaveCount(
    77,
  );
  await search.fill("00_Accordo");
  const path = await page
    .locator('article a[href^="./FONTI/"]')
    .getAttribute("href");
  const save = page.getByRole("button", {
    name: /Scarica offline .*00_Accordo/,
  });
  await save.click();
  await count(1);
  await page.getByRole("button", { name: /Rimuovi .*00_Accordo/ }).click();
  await count(0);
  await context.setOffline(true);
  await save.click();
  await expect(
    page.getByText(
      /Fonte non raggiungibile|Impossibile completare|Documento non disponibile offline/,
    ),
  ).toBeVisible();
  await count(0);
  await context.setOffline(false);
  await save.click();
  await count(1);
  await context.setOffline(true);
  await page.reload();
  await count(1);
  const verify = async () =>
    page.evaluate(async (url) => {
      const response = await fetch(url);
      const data = new Uint8Array(await response.arrayBuffer());
      return [
        response.status,
        new TextDecoder().decode(data.slice(0, 4)),
        data.length,
      ];
    }, path);
  expect(await verify()).toEqual([200, "%PDF", 289744]);
  await context.setOffline(false);
  await page.getByRole("button", { name: /Scarica fonti/ }).click();
  await count(77);
  await page.getByRole("button", { name: /Scarica documenti F01/ }).click();
  await expect(
    page.getByText("9 di 9 documenti F01 disponibili", { exact: true }),
  ).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await count(77);
  const verified = await page.evaluate(async () => {
    const list = Object.entries(await (await fetch("./archivio.json")).json());
    let ok = 0;
    for (const [path, { sha256 }] of list) {
      const response = await fetch("./" + path);
      const digest = new Uint8Array(
        await crypto.subtle.digest("SHA-256", await response.arrayBuffer()),
      );
      if (
        response.ok &&
        [...digest].map((n) => n.toString(16).padStart(2, "0")).join("") ===
          sha256
      )
        ok++;
    }
    return ok;
  });
  expect(verified).toBe(86);
  const contract = await page
    .locator('article a[href*="All03_Contratto"]')
    .getAttribute("href");
  expect(contract).toContain("3+2.pdf");
  const encoded = contract.replace("+", "%2B");
  const copies = await page.evaluate(
    async (urls) =>
      Promise.all(
        urls.map(async (path) => {
          const res = await fetch(path);
          const hash = await crypto.subtle.digest(
            "SHA-256",
            await res.arrayBuffer(),
          );
          return [
            res.status,
            res.headers.get("Content-Type"),
            Array.from(new Uint8Array(hash)),
          ];
        }),
      ),
    [contract, encoded, contract.replace("+", "%2b") + "?download=1"],
  );
  expect(copies[0].slice(0, 2)).toEqual([200, "application/pdf"]);
  expect(copies[1]).toEqual(copies[0]);
  expect(copies[2]).toEqual(copies[0]);
  await page.getByText("Rimuovi tutte le copie offline").click();
  await count(0);
  expect((await verify())[0]).toBe(503);
  await expect
    .poll(() =>
      page.evaluate(async (url) => (await fetch(url)).status, encoded),
    )
    .toBe(503);
  await view(page, "panoramica", "Panoramica");
  await page.getByRole("button", { name: "Apri esempio" }).click();
  await expect(page.locator(".kpi").first()).toContainText("506,52");
});

test("A-04, A-11, A-14 · durata esplicita, 4+4 anteriore e limiti della stima", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Apri esempio" }).click();
  await expect(page.getByRole("button", { name: "Avanzata" })).toHaveCount(0);
  await view(page, "variazioni", "Condizioni contrattuali");
  await page.getByLabel("Data di stipula").fill("2024-07-01");
  await page.getByLabel("Decorrenza").fill("2024-07-01");
  await view(page, "imposte", "Imposte e guadagno netto");
  await page.locator(".tabs").getByText("4+4", { exact: true }).click();
  await expect(page.locator("main")).not.toContainText(
    "Detrazioni dell’inquilino",
  );
  await expect(page.locator("main")).not.toContainText("E-FUORI-AMBITO");
  await expect(page.locator("main")).toContainText("Cedolare secca · 21%");
  await view(page, "scadenze", "Scadenzario");
  await page.getByText("Trasloco, diffida e variazioni").click();
  await page.getByLabel("Risoluzione anticipata").fill("2026-03-31");
  await view(page, "confronto", "Confronto economico");
  await expect(page.locator("main")).toContainText("50% del reddito fondiario");
  await expect(page.locator("main")).toContainText("IRPEF e addizionali");
});

test("V-01 · regole e questione Q-05 provengono dai documenti aggiornati", async ({
  page,
}) => {
  await page.goto("./#fonti");
  await expect(page.getByRole("button", { name: "Avanzata" })).toHaveCount(0);
  const { readFileSync } = await import("node:fs");
  const txt = readFileSync(
    "DOCUMENTAZIONE/QUESTIONI_NORMATIVE_APERTE.md",
    "utf8",
  );
  const questions = txt.split(/^## Q-/m).slice(1);
  expect(questions).toHaveLength(25);
  for (const s of [
    "V-01 del 16/12/2026",
    "Nessuna zona predefinita",
    "Impostazione originaria F01, superata",
  ])
    expect(questions[4]).toContain(s);
  await expect(
    page.locator('article a[href*="QUESTIONI_NORMATIVE_APERTE"]'),
  ).toHaveCount(1);
  await page.getByLabel(/Cerca fra/).fill("R-ZON-02");
  const rule = page.locator("article").filter({ hasText: "R-ZON-02" });
  await expect(rule).toContainText(
    "nessuna classificazione automatica della zona",
  );
  await expect(rule).toContainText("V-01 16/12/2026");
  await view(page, "immobile", "Immobile e zona");
  await expect(
    page.locator(".alert").filter({ hasText: "80–120 m" }),
  ).toContainText("margine di circa 150 m");
});

test("V-01 · riapertura di una pratica senza zona e importazione di un backup F04", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByText("Nuova pratica", { exact: true }).click();
  await page.getByLabel("Nome pratica").fill("Zona da verificare");
  await page.getByLabel("Latitudine").fill("44,8827029");
  await page.getByLabel("Longitudine").fill("7.3196319");
  await page.getByRole("button", { name: "Salva", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("salvata");
  await page.reload();
  await view(page, "pratiche", "Le mie pratiche");
  await page.getByRole("button", { name: /Zona da verificare/ }).click();
  const verify = async (label) => {
    await expect(page.locator("header")).toContainText(label);
    await view(page, "immobile", "Immobile e zona");
    await expect(page.locator(".zone[aria-pressed=true]")).toHaveCount(0);
    await expect(page.getByLabel("Latitudine")).toHaveValue("44,8827029");
    await expect(page.locator(".leaflet-overlay-pane path")).toBeVisible();
    await view(page, "pratiche", "Le mie pratiche");
    await page.getByRole("button", { name: "Esporta", exact: true }).click();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Backup JSON" }).click(),
    ]);
    const data = JSON.parse(
      Buffer.concat(
        await (await download.createReadStream()).toArray(),
      ).toString(),
    );
    expect(data.zone).toBeNull();
    return data;
  };
  const practice = await verify("Zona da verificare");
  await page.locator("input[type=file]").setInputFiles({
    name: "pratica-f04.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({ ...practice, name: "Pratica F04", zone: 0 }),
    ),
  });
  await verify("Pratica F04");
});
