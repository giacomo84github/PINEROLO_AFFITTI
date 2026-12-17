import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { types } from "../src/model.js";
const evidence = process.env.EVIDENZE_F06;
const button = (page, name) => page.getByRole("button", { name, exact: true });
const field = (page, name) => page.getByLabel(name).first();
const go = async (page, key) => {
  await page.locator(".footNav .primary").click();
  await expect(page).toHaveURL(new RegExp("#" + key + "$"));
  await expect(page.locator("main h1")).toBeVisible();
};
const sections = [
  "immobile",
  "superfici",
  "dotazioni",
  "variazioni",
  "canoni",
  "imposte",
  "confronto",
  "documenti",
  "uffici",
  "scadenze",
];
async function inspect(page, id, selector, save) {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const issues = await page.evaluate(() => {
    const result = [];
    if (document.documentElement.scrollWidth > innerWidth)
      result.push("pagina");
    const visible = (x) => x.getBoundingClientRect().width > 0;
    const overlaps = (a, b) =>
      a.left < b.right - 1 &&
      b.left < a.right - 1 &&
      a.top < b.bottom - 1 &&
      b.top < a.bottom - 1;
    for (const n of document.querySelectorAll(
      "main .pair,main .grid,main .pathTop,main .contractCards,main .tabs,main .row,header,main .footNav",
    )) {
      const children = [...n.children].filter(visible);
      for (const [i, item] of children.entries()) {
        const rect = item.getBoundingClientRect();
        if (
          rect.right > innerWidth + 1 ||
          rect.left < 0 ||
          children
            .slice(i + 1)
            .some((el) => overlaps(el.getBoundingClientRect(), rect))
        )
          result.push(n.className + " " + item.textContent.slice(0, 20));
      }
    }
    for (const el of document.querySelectorAll(
      "main .control>span,main button,main .btn,main .pair strong, main h1,main h2,main .scroll",
    )) {
      if (visible(el) && el.scrollWidth > el.clientWidth + 2)
        result.push("taglio " + el.textContent.slice(0, 30));
      if (
        visible(el) &&
        el.matches(".control>span") &&
        el.getBoundingClientRect().height > 46
      )
        result.push("unità spezzata");
    }
    return result;
  });
  expect(issues, id).toEqual([]);
  if (evidence && save) {
    mkdirSync(evidence, { recursive: true });
    if (selector)
      await selector.evaluate((el) => el.scrollIntoView({ block: "start" }));
    else await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(170);
    await page.screenshot({
      path: evidence + "/" + id + ".png",
      animations: "disabled",
      scale: "css",
    });
  }
}
async function start(page) {
  await page.goto("./");
  await expect(button(page, "Semplice")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".kpi")).toHaveCount(0);
  await button(page, "Nuova pratica").click();
  await expect(page.locator(".zone[aria-pressed=true]")).toHaveCount(0);
  await expect(field(page, /Via e numero civico/)).toHaveValue("");
}
const profiles = [
  ["3+2", 320, "non arredato"],
  ["4+2", 360, "arredato completo"],
  ["5+2", 390, "nuova costruzione"],
  ["6+2", 430, "ristrutturazione"],
  ["4+4", 390, "APE non conosciuto"],
];
for (const [term, width, profile] of profiles)
  test(
    "Percorso vuoto " + term + " · " + profile + " · " + width + " px",
    async ({ page, context }, info) => {
      test.setTimeout(110000);
      const mobile = info.project.name.startsWith("Android");
      const file = (pageName) =>
        term.replace("+", "-") + "_" + (mobile ? width : "PC") + "_" + pageName;
      const save = mobile || term === "4+2";
      const take = (name, where, want = term === "5+2") =>
        inspect(page, file(name), where, save && want);
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const fill = async (label, v) => field(page, label).fill(v);
      const choose = async (label, v) => field(page, label).selectOption(v);
      if (mobile) await page.setViewportSize({ width, height: 820 });
      await page.goto("./");
      await take(
        "00-inizio",
        null,
        (mobile && term === "5+2") || (!mobile && term === "4+2"),
      );
      await start(page);
      await expect(page.locator("footer")).toContainText(
        "Disponibile offline",
        { timeout: 20000 },
      );
      if (term === "6+2") await context.setOffline(true);
      await fill(/Via e numero civico/, "Via Enrico Cravero 12");
      await button(page, "Cerca indirizzo").click();
      await expect(page.locator(".leaflet-overlay-pane path")).toBeVisible();
      await expect(page.locator(".zone[aria-pressed=true]")).toHaveCount(0);
      await expect(page.locator("main")).toContainText(
        "civico non localizzato",
      );
      await page.locator(".z0").click();
      await take("01-zona", page.locator(".zones"));
      await go(page, "superfici");
      await fill(/Abitazione, esclusi/, "52,00");
      await fill(/Terrazze/, "10");
      if (mobile) {
        await page.setViewportSize({ width, height: 365 });
        const input = field(page, /Abitazione, esclusi/);
        await input.focus();
        await input.evaluate((x) => x.scrollIntoView({ block: "center" }));
        await expect(input).toHaveAttribute("inputmode", "decimal");
        await expect(input).toBeInViewport({ ratio: 1 });
        await take("02-tastiera", input.locator("../.."), true);
        await page.setViewportSize({ width, height: 820 });
      }
      const surface = page
        .locator(".card")
        .filter({ hasText: "Superficie convenzionale maggiorata" });
      await expect(surface).toContainText("54,50");
      await expect(surface).toContainText("65,40");
      await take("02-superfici", surface);
      await go(page, "dotazioni");
      await expect(field(page, /Quale classe indica/)).toHaveValue("");
      if (term !== "4+4") await choose(/Quale classe indica/, "C");
      await choose(/Come viene affittato/, term === "4+2" ? "full" : "none");
      if (term === "4+2") {
        await choose(/La cucina comprende/, "yes");
        await choose(/Hai acquistato arredi/, "yes");
        await fill(/Quando hai acquistato/, "2025-01-02");
        await fill(/Quanto sono costati/, "5200");
      }
      if (term === "5+2") await fill(/ultimato l’edificio/, "2024-02-12");
      await choose(/Hai ristrutturato/, term === "6+2" ? "yes" : "no");
      if (term === "6+2") {
        await fill(/Quando sono terminati/, "2023-01-01");
        await fill(/Quanto hai speso/, "19000");
      }
      for (const [key, val] of [
        [/Quale parcheggio/, "no"],
        [/cantina a uso/, "no"],
        [/C’è un sottotetto/, "no"],
        [/Quale spazio esterno/, "no"],
        [/terrazzo verandato/, "no"],
        [/Come si riscalda/, "4b"],
        [/Quale climatizzatore/, "5a"],
        [/allacciato/, "yes"],
        [/doppi vetri/, "yes"],
        [/Come si raggiunge/, "6a"],
        [/Lo stabile/, "no"],
        [/due ingressi/, "no"],
        [/videocitofono/, "yes"],
        [/porta è blindata/, "yes"],
        [/antenna satellitare/, "yes"],
        [/Quanti servizi/, "1"],
        [/lavanderia/, "no"],
        [/bus extraurbano/, "yes"],
        [/migliorare l’efficienza/, "no"],
        [/Ci sono interventi Sismabonus/, "no"],
        [/eliminate barriere/, "no"],
      ])
        await choose(key, val);
      await page.getByLabel(/Ho esaminato/).check();
      await expect(page.locator(".quality")).toContainText(
        "Dotazioni superiori raggiunte",
      );
      await take("03-dotazioni", page.locator(".quality"));
      await go(page, "variazioni");
      await fill("Data di stipula", "2026-01-01");
      await fill("Decorrenza", "2026-01-01");
      await fill(/mensilità di deposito/, "0");
      await choose(/È prevista una fideiussione/, "no");
      await choose(/Richiedi altre garanzie/, "no");
      await choose(/Concedi il recesso/, "yes");
      await expect(page.locator("main")).toContainText("0,00%");
      await take("04-condizioni", page.locator(".card").nth(1));
      await go(page, "canoni");
      await expect(page.locator(".contractCards .card")).toHaveCount(4);
      await expect(page.locator("main")).not.toContainText("E-CERT");
      await expect(page.locator("main")).toContainText(
        "Attestazione da completare",
      );
      if (term === "4+4")
        await expect(page.locator("main")).toContainText("Stima neutra");
      await fill(/importo mensile ipotizzato/, "1000");
      await page.locator(".tabs").getByText(term, { exact: true }).click();
      await take(
        "05-intervalli",
        page.locator(".contractCards"),
        term !== "4+4",
      );
      if (term !== "4+4") {
        const primary = page
          .locator(".card")
          .filter({ hasText: "Scegli il canone " + term });
        const row = page
          .locator(".contractCards .card")
          .nth(types.indexOf(term));
        await row.locator("summary").click();
        const text = await row.innerText();
        const expected = {
          "3+2": "392,40",
          "4+2": "450,28",
          "5+2": "459,11",
          "6+2": "450,61",
        };
        await expect(row.locator(".emphasis").first()).toContainText(
          expected[term],
        );
        if (term === "5+2")
          expect(text).toContain("Classe energetica · esclusa");
        await row.locator("summary").click();
        await button(page, "Verifica un canone proposto").click();
        await fill("Canone proposto", "800");
        await expect(primary).toContainText("Eccedenza di");
        await take("05-eccedenza", primary);
        await primary.getByRole("button", { name: /Sostituisci con/ }).click();
        await expect(primary).not.toContainText("Eccedenza di");
        await button(page, "Come posso aumentare il canone?").click();
        await expect(page.locator(".optimizer")).toContainText(
          "Ipotesi future",
        );
        await take("05-ottimizza", page.locator(".optimizer"));
        await take(
          "05-interventi",
          page.locator(".optimizer > article").first(),
        );
        await field(page, /Non ipotizzare nuovi arredi/).check();
        await field(page, /Mantieni deposito/).check();
        await field(page, /Mantieni le condizioni/).check();
        await expect(page.locator(".optimizer > article")).toHaveCount(0);
      }
      await go(page, "imposte");
      await fill(/Rendita catastale dell’abitazione/, "1200");
      await choose(/rinunciato agli aumenti/, "yes");
      if (term !== "4+4") {
        await choose(/presentato al Comune/, "no");
        await choose(/residenza o dimora/, "no");
        await expect(page.locator("main")).toContainText(
          "Risparmio ancora conseguibile",
        );
        await expect(page.locator("main")).toContainText("2.056,32");
        await expect(page.locator("main")).toContainText("725,76");
      }
      await take(
        "06-imposte",
        page.locator(".card").filter({ hasText: "Imposte del " + term }),
      );
      await go(page, "confronto");
      await expect(page.locator(".contractCards .card")).toHaveCount(5);
      await expect(page.locator(".graph")).toContainText("7.423,68");
      await take("07-grafico", page.locator(".graph"), true);
      const years = page
        .locator(".card")
        .filter({ hasText: "Confronto su più anni" });
      await field(page, "Anni di confronto").fill("7");
      await years.locator("summary").nth(types.indexOf(term)).click();
      await expect(years).toContainText("2032");
      await take("07-pluriennale", years);
      await take(
        "07-scheda",
        page.locator(".contractCards .card").nth(types.indexOf(term)),
        true,
      );
      const cash = page.locator(".contractCards .card").last();
      await cash.locator("summary").click();
      await expect(cash).toContainText("9.943,68");
      await expect(cash).toContainText("2.520,00");
      await take("07-cassa", cash, term === "4+4");
      await go(page, "documenti");
      await expect(page.locator(".tabs [aria-pressed=true]")).toHaveText(term);
      await take("08-documenti");
      const phases = page
        .locator(".card")
        .filter({ hasText: "Procedura in nove fasi" });
      await expect(phases.locator("details")).toHaveCount(9);
      await expect(phases.locator('a[href^="./FONTI/"]')).toHaveCount(9);
      await phases.locator("summary").nth(3).click();
      await take("08-registrazione", phases.locator("details").nth(3));
      await go(page, "uffici");
      await expect(page.locator(".marker").first()).toBeVisible();
      await take("09-uffici", page.locator(".map"));
      await go(page, "scadenze");
      await expect(button(page, "Prossimi 30 giorni")).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      const first = page.locator(".agenda").first();
      const title = await first.locator("label").innerText();
      await first.locator("input").click();
      await button(page, "Calendario completo").click();
      await expect(
        page
          .locator(".agenda")
          .filter({ hasText: title })
          .locator("input:checked")
          .first(),
      ).toBeVisible();
      const download = page.waitForEvent("download");
      await button(page, "Calendario .ics").click();
      expect((await download).suggestedFilename()).toBe("scadenze.ics");
      await button(page, "Anno corrente").click();
      await expect(button(page, "Anno corrente")).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await button(page, "Prossimi 30 giorni").click();
      await take("10-scadenze", page.locator(".card").nth(1));
      await button(page, "Salva").click();
      await expect(page.locator(".toast")).toContainText("salvata");
      await page.reload();
      await page.locator("header .switch").click();
      await page.getByRole("button", { name: /Nuova pratica ·/ }).click();
      await expect(page.locator(".hero")).toContainText("Via Enrico Cravero");
      await expect(page.locator(".kpi").first()).toContainText(
        term === "4+4" ? "1.000,00" : /\d+,\d\d/,
      );
      await take("11-ripristino");
      expect(errors).toEqual([]);
    },
  );

test("F06-C · Via Enrico Cravero senza civico né informazioni aggiunte", async ({
  page,
}, info) => {
  await start(page);
  const mobile = info.project.name.startsWith("Android");
  await field(page, /Via e numero civico/).fill("Via Enrico Cravero, Pinerolo");
  await button(page, "Cerca indirizzo").click();
  await expect(page.locator("main")).toContainText("Riferimento sulla via");
  await expect(page.locator(".zone[aria-pressed=true]")).toHaveCount(0);
  await page.locator(".z0").click();
  await go(page, "superfici");
  await field(page, /Abitazione, esclusi/).fill("52");
  await field(page, /Terrazze/).fill("10");
  const surface = page
    .locator(".card")
    .filter({ hasText: "Superficie convenzionale maggiorata" });
  await expect(surface).toContainText("65,40");
  await inspect(page, "Cravero-1-superfici", surface, mobile);
  await go(page, "dotazioni");
  await field(page, /Quale classe indica/).selectOption("C");
  await expect(field(page, /Come viene affittato/)).toHaveValue("");
  await go(page, "variazioni");
  await expect(field(page, /mensilità di deposito/)).toHaveValue("");
  await expect(
    page
      .locator(".field")
      .filter({ hasText: "%" })
      .locator("input[inputmode=decimal]"),
  ).toHaveCount(0);
  await go(page, "canoni");
  const cards = page.locator(".contractCards .card");
  await expect(cards).toHaveCount(4);
  await field(page, /importo mensile ipotizzato/).fill("1.000,00");
  await page.getByText("Quanto cambia se la fascia è diversa?").click();
  const bands = page
    .locator("details")
    .filter({ hasText: "Quanto cambia se la fascia è diversa?" });
  await expect(bands).toContainText("343,35");
  await inspect(page, "Cravero-2-fasce", bands, mobile);
  for (const [i, t] of types.slice(0, 4).entries()) {
    await page.locator(".tabs").getByText(t, { exact: true }).click();
    await expect(cards.nth(i).locator(".emphasis").first()).toContainText(
      ["274,68", "281,55", "288,41", "295,28"][i],
    );
    await button(page, "Verifica un canone proposto").click();
    await field(page, "Canone proposto").fill("800");
    const proposal = page
      .locator(".card")
      .filter({ hasText: "Scegli il canone " + t });
    await expect(proposal).toContainText(
      "Eccedenza di " + ["525,32", "518,45", "511,59", "504,72"][i],
    );
    await expect(page.locator("main")).not.toContainText(
      /425,10|366,40|E-ARR-HI/,
    );
    if (!i) await inspect(page, "Cravero-3-proposta", proposal, mobile);
    await proposal.getByRole("button", { name: /Sostituisci con/ }).click();
    await expect(proposal).not.toContainText("Eccedenza di");
  }
  const options = page
    .locator(".card")
    .filter({ hasText: "Combinazioni possibili" });
  await expect(options).toContainText("Se solo cucina attrezzata");
  await expect(options).toContainText("Se completamente arredata");
  await inspect(page, "Cravero-4-alternative", options, mobile);
  await button(page, "Scegli un importo nell’intervallo").click();
  await field(page, "Importo mensile scelto").fill("201,65");
  await expect(
    page.locator(".card").filter({ hasText: "Scegli il canone 6+2" }),
  ).toContainText("201,65");
  await button(page, "Usa il massimo calcolato").click();
  await expect(field(page, "Importo mensile scelto")).toHaveCount(0);
  await go(page, "imposte");
  await expect(page.locator("main")).toContainText("Completa le rendite");
});
test("F06-Z · indirizzo, civico e 4+4 senza zona, risposta online controllata e servizio indisponibile", async ({
  page,
  context,
}, info) => {
  await start(page);
  const input = field(page, /Via e numero civico/);
  await input.fill("Piazza Vittorio Veneto 1");
  await input.press("Enter");
  await expect(page.locator("main")).toContainText("Edificio.");
  await expect(page.locator(".leaflet-overlay-pane path")).toBeVisible();
  let searches = 0;
  await context.route("https://photon.komoot.io/api/**", async (route) => {
    searches++;
    if (searches === 2) return route.abort();
    const q = new URL(route.request().url()).searchParams.get("q");
    expect(q).toBe("Piazza Vittorio Veneto 1, Pinerolo, Italia");
    return route.fulfill({
      json: {
        features: [
          {
            properties: {
              city: "Pinerolo",
              street: "Piazza Vittorio Veneto",
              housenumber: "1",
            },
            geometry: { coordinates: [7.3323154, 44.8873035] },
          },
          {
            properties: { city: "Torino", name: "Altro" },
            geometry: { coordinates: [7, 45] },
          },
        ],
      },
    });
  });
  expect(searches).toBe(0);
  await button(page, "Cerca online").click();
  await expect(page.locator("button.result")).toHaveCount(1);
  await page.locator("button.result").click();
  await expect(page.locator("main")).toContainText("Civico indicativo");
  await button(page, "Cerca online").click();
  await expect(page.locator("main")).toContainText("Servizio non disponibile");
  await expect(page.locator(".zone[aria-pressed=true]")).toHaveCount(0);
  await go(page, "superfici");
  await field(page, /Abitazione, esclusi/).fill("75");
  for (const key of ["dotazioni", "variazioni", "canoni"]) await go(page, key);
  await expect(page.locator(".contractCards")).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: /Scegli la zona sulla carta/ }),
  ).toBeVisible();
  await field(page, /importo mensile ipotizzato/).fill("1.000,00");
  await inspect(
    page,
    "Zona-da-confermare",
    null,
    info.project.name.startsWith("Android"),
  );
  await go(page, "imposte");
  await field(page, /Rendita catastale dell’abitazione/).fill("1200");
  await go(page, "confronto");
  await expect(page.locator(".graph")).toContainText("7.423,68");
  await expect(page.locator(".contractCards .card")).toHaveCount(1);
});
test("F06-M · modalità avanzata, motivazione, consultazione ed esportazione delle combinazioni", async ({
  page,
}, info) => {
  await start(page);
  await page.locator(".z1").click();
  await go(page, "superfici");
  await field(page, /Abitazione, esclusi/).fill("64");
  await go(page, "dotazioni");
  await field(page, /ultimato l’edificio/).fill("2025-01-21");
  await field(page, /Quale classe indica/).selectOption("F");
  await go(page, "variazioni");
  const reason = field(page, /Ricorre una di queste/);
  await reason.selectOption({ index: 1 });
  await expect(
    page.locator(".card").filter({ hasText: "Ricorre una di queste" }),
  ).toContainText("10,00%");
  await reason.selectOption("");
  await expect(
    page.locator(".card").filter({ hasText: "Ricorre una di queste" }),
  ).toContainText("0,00%");
  await expect(field(page, /Motiva la scelta/)).toHaveCount(0);
  await button(page, "Avanzata").click();
  await field(page, /Motiva la scelta/).fill("Ipotesi di negoziazione");
  await field(page, /Nuova costruzione · da/).fill("8,5");
  await expect(page.locator(".emphasis")).toContainText("3,50%");
  await go(page, "canoni");
  await button(page, "Consulta tutte le combinazioni").click();
  await expect(page.getByText("12288 risultati · pagina 1")).toBeVisible();
  const download = page.waitForEvent("download");
  await button(page, "Esporta matrice completa").click();
  const file = await download;
  const text = (await import("node:fs")).readFileSync(
    await file.path(),
    "utf8",
  );
  expect(text.trim().split("\n")).toHaveLength(12290);
  await inspect(
    page,
    "Avanzata-matrice",
    page.locator(".card").filter({ hasText: "Matrice delle combinazioni" }),
    info.project.name.startsWith("Android"),
  );
  await button(page, "Semplice").click();
  await expect(page.locator("main")).not.toContainText(
    "Matrice delle combinazioni",
  );
  await page.locator(".contractCards summary").first().click();
  await expect(page.locator(".contractCards .card").first()).toContainText(
    "15,00%",
  );
  await expect(page.locator(".contractCards .card").first()).toContainText(
    "−5,00%".replace("−", "-"),
  );
});
test("F06-L · vecchio file con arredo incompatibile, alternative ed esclusione preventiva", async ({
  page,
}, info) => {
  const { blank } = await import("../src/model.js");
  await page.goto("./");
  await page.getByRole("link", { name: "Apri una pratica" }).click();
  await page.locator("input[type=file]").setInputFiles({
    name: "archivio.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        ...blank,
        zone: 1,
        A: 52,
        Te: 10,
        h: 10,
        i: 5,
        ape: "C",
        name: "Vecchia pratica",
      }),
    ),
  });
  await expect(page.locator("main")).toContainText("Pratica importata");
  await page.getByRole("link", { name: /Scegli o verifica l’importo/ }).click();
  const plans = page
    .locator(".card")
    .filter({ hasText: "Combinazioni possibili" });
  await expect(plans).toContainText("La vecchia pratica sommava");
  await inspect(
    page,
    "Migrazione-arredo",
    plans,
    info.project.name.startsWith("Android"),
  );
  await page.getByRole("link", { name: "Correggi l’arredamento" }).click();
  const select = field(page, /Come viene affittato/);
  await select.selectOption("full");
  await expect(select.locator("option[value=conflict]")).toHaveCount(0);
  await expect(field(page, /La cucina comprende/)).toBeVisible();
  await select.selectOption("kitchen");
  await expect(field(page, /La cucina comprende/)).toHaveCount(0);
  await go(page, "variazioni");
  await go(page, "canoni");
  const first = page.locator(".contractCards .card").first();
  await first.locator("summary").click();
  await expect(first).toContainText("Cucina attrezzata · +5,00%");
  await expect(first).not.toContainText("Arredo completo · +10,00%");
});
test("F06-S · soglia dei 41 m², veranda con punti e riduzione del minimo", async ({
  page,
}, info) => {
  const mobile = info.project.name.startsWith("Android");
  if (mobile) await page.setViewportSize({ width: 360, height: 820 });
  await start(page);
  await page.locator(".z0").click();
  await go(page, "superfici");
  await field(page, /Abitazione, esclusi/).fill("41");
  await field(page, "Terrazze").fill("1");
  const terrace = page.locator("article").filter({ hasText: "Terrazze" });
  await expect(terrace).toContainText("-6,96");
  await expect(terrace).toContainText("-83,52");
  await inspect(
    page,
    "Soglia-41",
    page.locator(".card").filter({ hasText: "Quanto incide" }),
    mobile,
  );
  await field(page, "Terrazze").fill("");
  await field(page, /Abitazione, esclusi/).fill("52");
  await page.getByText("Mansarda, giardino, posti auto e altri spazi").click();
  await field(page, "Verande").fill("10");
  await go(page, "dotazioni");
  await field(page, /Quale parcheggio/).selectOption("1a");
  await field(page, /cantina a uso/).selectOption("yes");
  await field(page, /C’è un sottotetto/).selectOption("yes");
  await field(page, /Come si riscalda/).selectOption("4b");
  await expect(page.locator(".quality")).toContainText("Base");
  await field(page, /terrazzo verandato/).selectOption("yes");
  await expect(page.locator(".quality")).toContainText("Media");
  await page.locator(".footNav").getByText("Indietro").click();
  const veranda = page.locator("article").filter({ hasText: "Verande" });
  await expect(veranda).toContainText("0,00");
  await expect(veranda).toContainText("31,20");
  await expect(veranda).toContainText("374,40");
  await inspect(
    page,
    "Veranda-punteggio",
    page.locator(".card").filter({ hasText: "Quanto incide" }),
    mobile,
  );
  await go(page, "dotazioni");
  await go(page, "variazioni");
  const card = page
    .locator(".card")
    .filter({ hasText: "Ricorre una di queste" });
  await expect(card).toContainText("0,00%");
  await field(page, /Ricorre una di queste/).selectOption({ index: 2 });
  await expect(card).toContainText("10,00%");
  await field(page, /Ricorre una di queste/).selectOption("");
  await expect(card).toContainText("0,00%");
  await inspect(page, "Minimo-nessuna-riduzione", card, mobile);
});
test("F06-O · ottimizzatore sotto soglia, con e senza rendita e con clausole bloccate", async ({
  page,
}, info) => {
  const mobile = info.project.name.startsWith("Android");
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  if (mobile) await page.setViewportSize({ width: 320, height: 820 });
  await start(page);
  await page.locator(".z0").click();
  await go(page, "superfici");
  await field(page, /Abitazione, esclusi/).fill("76,50");
  await go(page, "dotazioni");
  await field(page, /Quale classe indica/).selectOption("C");
  await field(page, /Come viene affittato/).selectOption("none");
  await go(page, "variazioni");
  await field(page, /mensilità di deposito/).fill("2");
  await field(page, /È prevista una fideiussione/).selectOption("no");
  await field(page, /Richiedi altre garanzie/).selectOption("no");
  await field(page, /Concedi il recesso/).selectOption("no");
  await go(page, "canoni");
  const show = button(page, "Come posso aumentare il canone?");
  await show.click();
  await field(page, /Mantieni deposito/).check();
  await field(page, /Non ipotizzare nuovi arredi/).check();
  const delta = page.locator(".optimizer > article");
  await expect(delta).toHaveCount(1);
  await expect(delta).toContainText("Completa i dati per l’incremento netto");
  await delta.getByRole("link").click();
  await field(page, /Rendita catastale dell’abitazione/).fill("670,50");
  await page.locator(".footNav").getByText("Indietro").click();
  await show.click();
  await expect(delta).toHaveCount(1);
  await expect(delta).toContainText("Incremento netto annuo");
  // Il 10% si arrotonda separatamente per ciascuna delle due cedolari.
  // (4148,64 - 414,86) - (4052,16 - 405,22) = 86,84.
  await expect(delta).toContainText("86,84");
  await expect(delta).toContainText("8,04");
  await expect(delta).not.toContainText("Assenza di garanzie");
  await inspect(page, "Ottimizzatore-netto", delta, mobile);
  await field(page, /Mantieni le condizioni/).check();
  await expect(delta).toHaveCount(0);
  expect(errors).toEqual([]);
});
