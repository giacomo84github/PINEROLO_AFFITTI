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
  await expect(
    page.getByRole("button", { name: /^(Semplice|Avanzata)$/ }),
  ).toHaveCount(0);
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
        await expect(
          field(page, /Quando hai acquistato|Quanto sono costati/),
        ).toHaveCount(0);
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
      await expect(page.getByLabel(/Ho esaminato/)).toHaveCount(0);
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
      await take("04-condizioni", page.locator(".clauseEffect"));
      await go(page, "canoni");
      await expect(page.locator(".contractCards .card")).toHaveCount(4);
      await expect(page.locator("main")).not.toContainText("E-CERT");
      await expect(page.locator("main")).toContainText(
        "Si ipotizza di ottenere entrambe le firme",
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
        await expect(row.locator(":scope > .pair").nth(2)).toContainText(
          expected[term],
        );
        if (term === "5+2")
          expect(text).toContain("Classe energetica · esclusa");
        await row.locator("summary").click();
        await fill("Importo mensile scelto", "800");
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
        await expect(page.locator(".optimizer input")).toHaveCount(0);
      }
      await go(page, "imposte");
      await fill(/Rendita catastale dell’abitazione/, "1200");
      await choose(/rinunciato agli aumenti/, "yes");
      if (term !== "4+4") {
        await choose(/presentato al Comune/, "no");
        await choose(/residenza e la dimora/, "no");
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
      const cards = page.locator(".contractCards .card");
      await expect(cards.last()).toContainText("618,64");
      await expect(cards.last()).toContainText("2.520,00");
      await expect(cards.last()).not.toContainText("Mensile equivalente 4+4");
      await expect(page.locator("main")).not.toContainText(
        /Netto mensile equivalente|Netto se i benefici non spettano|Netto e movimenti sul conto|Flusso di cassa|9\.943,68/,
      );
      await expect(page.locator("main")).toContainText("adeguamenti ISTAT");
      for (let j = 0; j < 4; j++) {
        const pairs = cards.nth(j).locator(".pair");
        for (const [index, label] of [
          "Canone lordo mensile",
          "Mensile equivalente 4+4",
          "Netto mensile",
          "Netto annuale",
        ].entries()) {
          await expect(pairs.nth(index).locator("span")).toHaveText(label);
          await expect(pairs.nth(index)).toHaveClass(
            index < 2 ? "pair" : "pair emphasis",
          );
        }
      }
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
    await field(page, "Importo mensile scelto").fill("800");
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
  await expect(options).toContainText("Solo cucina attrezzata");
  await expect(options).toContainText("Arredo completo");
  await inspect(page, "Cravero-4-alternative", options, mobile);
  await field(page, "Importo mensile scelto").fill("201,65");
  await expect(field(page, "Importo mensile scelto")).toHaveValue("201,65");
  await expect(page.locator("main")).toContainText(
    "La proposta rientra nell’intervallo",
  );
  await button(page, "Usa il massimo calcolato").click();
  await expect(field(page, "Importo mensile scelto")).toHaveValue("");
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
test("F06-M · solo guida, massimo automatico, riduzione obbligatoria e nessuna personalizzazione", async ({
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
  await expect(button(page, "Avanzata")).toHaveCount(0);
  await go(page, "canoni");
  await expect(page.locator("main")).not.toContainText(
    "Matrice delle combinazioni",
  );
  await expect(field(page, /Valore scelto/)).toHaveCount(0);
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
  await page.locator("header .switch").click();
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
  await page.locator("main a[href='#canoni']").first().click();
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
  await page.locator(".footNav a").first().click();
  await page.locator(".footNav a").first().click();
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
  await expect(terrace).toContainText("0,25");
  await expect(page.locator("main")).toContainText("51,56");
  await expect(page.locator("main")).not.toContainText(
    /€|punteggio|Variazione mensile|Variazione annuale/i,
  );
  await inspect(
    page,
    "Soglia-41",
    page.locator(".card").filter({ hasText: "Superficie usata" }),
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
  await field(page, /La veranda indicata/).selectOption("yes");
  await expect(page.locator(".quality")).toContainText("Media");
  await inspect(page, "Veranda-punteggio", page.locator(".quality"), mobile);
  await page.locator(".footNav").getByText("Indietro").click();
  const veranda = page.locator("article").filter({ hasText: "Verande" });
  await expect(veranda).toContainText("0,00");
  await expect(veranda).not.toContainText(/punteggio|punti|€|canone/i);
  await inspect(
    page,
    "Veranda-metratura",
    page.locator(".card").filter({ hasText: "Quanto incide" }),
    mobile,
  );
  await go(page, "dotazioni");
  await expect(page.locator(".quality")).toContainText("Media");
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
test("F06-O · suggerimenti automatici e incremento netto senza alterare la pratica", async ({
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
  await expect(page.locator(".optimizer input")).toHaveCount(0);
  const delta = page
    .locator(".optimizer > article")
    .filter({ hasText: "Concedi il recesso libero" });
  await expect(delta).toHaveCount(1);
  await expect(page.locator(".optimizer")).toContainText(
    "Completa i dati fiscali",
  );
  await go(page, "imposte");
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
  await page.locator(".footNav a").first().click();
  await expect(field(page, /mensilità di deposito/)).toHaveValue("2");
  await expect(field(page, /Concedi il recesso/)).toHaveValue("no");
  expect(errors).toEqual([]);
});

async function blankHome(page, info, width) {
  const mobile = info.project.name.startsWith("Android");
  if (mobile) await page.setViewportSize({ width, height: 820 });
  await start(page);
  await page.locator(".z0").click();
  await go(page, "superfici");
  await field(page, /Abitazione, esclusi/).fill("52");
  await field(page, /Terrazze/).fill("10");
  return mobile;
}
test("F06-P · pertinenze, acquisto documentabile e clausole senza ripetizioni", async ({
  page,
}, info) => {
  const mobile = await blankHome(page, info, 320);
  const main = page.locator("main");
  await expect(main).toContainText("2% fino a 67");
  await expect(main).toContainText("4% oltre 67");
  await expect(field(page, /Superficie indicata nel contratto/)).toHaveCount(0);
  await field(page, /Box o autorimessa/).fill("15");
  await field(page, /Cantine/).fill("5");
  await field(page, /Soffitte/).fill("7");
  await main.getByText(/^Mansarda, giardino/).click();
  await field(page, /Giardino o cortile esclusivo/).fill("24");
  await go(page, "dotazioni");
  await expect(main.locator(".footNav a")).toHaveCount(2);
  await main.locator(".tracker summary").click();
  await expect(main.locator(".tracker a")).toHaveCount(0);
  await expect(main.locator(".tracker")).toContainText(
    "Dotazioni da verificare",
  );
  await main.locator(".tracker summary").click();
  await expect(
    field(
      page,
      /Quale parcheggio|C’è una cantina|C’è un sottotetto|Quale spazio esterno|Ho esaminato/,
    ),
  ).toHaveCount(0);
  const score = main.locator(".quality");
  await expect(score).toContainText("0,0");
  await field(page, /Quale uso del giardino/).selectOption("7b");
  await expect(score).toContainText("1,0");
  await field(page, /Il box indicato/).selectOption("1a");
  await field(page, /La cantina indicata/).selectOption("yes");
  await field(page, /La soffitta indicata/).selectOption("yes");
  await expect(score).toContainText("4,0");
  await inspect(
    page,
    "Pertinenze-recuperate",
    main.locator(".card").filter({ hasText: "Parcheggi e pertinenze" }),
    mobile,
  );
  await main.locator(".footNav a").first().click();
  await field(page, /Cantine/).fill("0");
  await go(page, "dotazioni");
  await expect(field(page, /cantina a uso/)).toHaveValue("yes");
  await expect(score).toContainText("4,0");
  await field(page, /cantina a uso/).selectOption("no");
  await expect(score).toContainText("3,0");
  await field(page, /Come viene affittato/).selectOption("full");
  await field(page, /La cucina comprende/).selectOption("no");
  const proof = field(
    page,
    /Hai acquistato arredi per almeno 5.000 € negli ultimi 5 anni, con spesa documentabile/,
  );
  await expect(proof.locator("option")).toHaveText([
    "Da verificare",
    "Sì",
    "No",
  ]);
  await proof.selectOption("yes");
  await expect(main).toContainText("Possibile aumento fino al 5%");
  await expect(main).toContainText("a parte il 10%");
  await expect(
    field(page, /Quando hai acquistato|Quanto sono costati/),
  ).toHaveCount(0);
  await inspect(
    page,
    "Acquisto-arredi",
    field(page, /Come viene affittato/).locator("../.."),
    mobile,
  );
  await go(page, "variazioni");
  const total = page.locator(".clauseEffect");
  await field(page, /mensilità di deposito/).fill("0");
  await field(page, /È prevista una fideiussione/).selectOption("no");
  await expect(total).toContainText("0,00%");
  await field(page, /Richiedi altre garanzie/).selectOption("no");
  await expect(total).toContainText("2,50%");
  await field(page, /Concedi il recesso/).selectOption("yes");
  await expect(total).toContainText("5,00%");
  await expect(total.locator(".pair")).toHaveCount(5);
  await expect(total.locator(".pair").nth(1)).toContainText(
    /\+\d+,\d\d € \/ \+\d+,\d\d €/,
  );
  await inspect(page, "Clausole-totale", total, mobile);
  await go(page, "canoni");
  await expect(main.locator("input,select")).toHaveCount(2);
  await button(page, "Come posso aumentare il canone?").click();
  await expect(main.locator(".optimizer input,.optimizer select")).toHaveCount(
    0,
  );
});
test("F06-Q · firme e spese dal canone scelto al netto su cinque anni", async ({
  page,
}, info) => {
  const mobile = await blankHome(page, info, 360);
  await go(page, "dotazioni");
  await field(page, /Quale classe indica/).selectOption("C");
  await field(page, /Come viene affittato/).selectOption("none");
  await go(page, "variazioni");
  await field(page, "Data di stipula").fill("2026-01-01");
  await field(page, "Decorrenza").fill("2026-01-01");
  await go(page, "canoni");
  await field(page, /Importo mensile scelto/).fill("250");
  await go(page, "imposte");
  await field(page, /Rendita catastale dell’abitazione/).fill("1200");
  await field(page, /rinunciato agli aumenti/).selectOption("yes");
  await field(page, /presentato al Comune/).selectOption("yes");
  await field(page, /residenza e la dimora/).selectOption("yes");
  const cert = field(page, /Attestazione di congruità/);
  const effect = page.locator(".certEffect");
  const taxes = page.locator(".card").filter({ hasText: "Imposte del 3+2" });
  await expect(cert).toHaveValue("planned");
  await expect(taxes).toContainText("1.974,24");
  await cert.selectOption("one");
  for (const n of ["68,04", "816,48", "844,08"])
    await expect(effect).toContainText(n);
  await inspect(page, "Firme-singola", cert.locator("../.."), mobile);
  await cert.selectOption("none");
  for (const n of ["21%", "138,38", "1.660,56"])
    await expect(effect).toContainText(n);
  await inspect(page, "Firme-nessuna", cert.locator("../.."), mobile);
  await cert.selectOption("two");
  await expect(taxes).toContainText("725,76");
  await cert.selectOption("planned");
  const costs = page.locator(".costs");
  await expect(costs.locator("input").first()).toBeHidden();
  await costs.locator("summary").click();
  await expect(costs).toContainText("0,00");
  await field(page, /Condominio a tuo carico/).fill("25,50");
  await field(page, /Assicurazione/).fill("240");
  await expect(costs).toContainText("306,00");
  await expect(costs).toContainText("20,00");
  await inspect(page, "Spese-ricorrenti", costs, mobile);
  for (const [label, value] of [
    [/Manutenzione straordinaria/, "500"],
    [/^Attestazione/, "110"],
    [/Attestato energetico/, "180"],
    [/Assistenza/, "70"],
    [/Registrazione/, "20"],
  ])
    await field(costs, label).fill(value, { timeout: 3500 });
  await field(costs, /Registrazione/).blur();
  await expect(costs).toContainText("880,00");
  await expect(costs).toContainText("1.426,00");
  await inspect(
    page,
    "Spese-iniziali",
    costs.getByText("Spese una tantum"),
    mobile,
  );
  await costs.locator("summary").click();
  await expect(taxes).toContainText("548,24");
  await inspect(page, "Spese-netto", taxes, mobile);
  await go(page, "confronto");
  const years = page
    .locator(".card")
    .filter({ hasText: "Confronto su più anni" });
  await years.locator("summary").first().click();
  await expect(years).toContainText("6.261,20");
  await inspect(page, "Spese-5-anni", years, mobile);
  await button(page, "Salva").click();
  await expect(page.locator(".toast")).toContainText("salvata");
  await page.reload();
  await page.locator("header .switch").click();
  await page.getByRole("button", { name: /Nuova pratica ·/ }).click();
  await page.locator("main a[href='#imposte']").click();
  await expect(cert).toHaveValue("planned");
  await expect(taxes).toContainText("548,24");
});

test.describe("Carta degli uffici", () => {
  test.use({ serviceWorkers: "block" });
  test("F06-U · cambio di Comune durante il caricamento della carta", async ({
    page,
  }) => {
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.stack));
    let finish;
    const gate = new Promise((resolve) => {
      finish = resolve;
    });
    await page.route("**/accordo.webp", async (route) => {
      await gate;
      await route.continue();
    });
    const image = page.waitForRequest("**/accordo.webp", { timeout: 8000 });
    await page.goto("./#uffici", { waitUntil: "domcontentloaded" });
    await image;
    const town = page.getByRole("combobox", { name: "Comune", exact: true });
    await town.selectOption("");
    await expect(page.locator("main")).toContainText("33 risultati");
    await town.selectOption("Pinerolo");
    await expect(town).toHaveValue("Pinerolo");
    finish();
    await expect(page.locator(".schematic .leaflet-image-layer")).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test("F06-A · tre domande positive, avvisi immediati e riapertura delle eccezioni", async ({
  page,
}, info) => {
  const mobile = info.project.name.startsWith("Android");
  if (mobile) await page.setViewportSize({ width: 360, height: 820 });
  await start(page);
  const scope = page
    .locator("details")
    .filter({ hasText: "Verifica l’ambito della locazione" });
  await scope.locator("summary").click();
  const questions = [
    /Affitti come proprietario privato/,
    /Affitti l’intera abitazione a Pinerolo/,
    /L’inquilino affitta la casa come privato/,
  ].map((label) => field(scope, label));
  const alert = scope.getByRole("alert");
  await expect(scope.locator("input[type=checkbox]")).toHaveCount(0);
  await expect(alert).toHaveCount(0);
  for (const q of questions) {
    await expect(q).toHaveValue("yes");
    await expect(q.locator("option")).toHaveText(["Sì", "No"]);
  }
  await inspect(page, "Ambito-locazione", scope, mobile);
  for (const q of questions) {
    await q.selectOption("no");
    await expect(alert).toBeVisible();
    await expect(alert).toContainText("cedolare secca al 10%");
    await expect(alert).toContainText("agevolazioni IMU");
    if (q === questions[0]) await inspect(page, "Ambito-avviso", scope, mobile);
    await q.selectOption("yes");
    await expect(alert).toHaveCount(0);
  }
  await questions[2].selectOption("no");
  await button(page, "Salva").click();
  await expect(page.locator(".toast")).toContainText("salvata");
  await page.reload();
  await page.locator("header .switch").click();
  await page.getByRole("button", { name: /Nuova pratica ·/ }).click();
  await page.locator("main a[href='#immobile']").click();
  await expect(questions[2]).toHaveValue("no");
  await expect(alert).toContainText("controverso");
  await expect(questions[0]).toHaveValue("yes");
  await expect(questions[1]).toHaveValue("yes");
});

test("F06-N · confronto del netto con il libero ed esportazione dalle superfici", async ({
  page,
}, info) => {
  const mobile = info.project.name.startsWith("Android");
  if (mobile) await page.setViewportSize({ width: 320, height: 820 });
  await blankHome(page, info, 320);
  await button(page, "Esporta").click();
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    button(page, "Confronto Excel").click(),
  ]);
  expect(file.suggestedFilename()).toBe("confronto.xlsx");
  expect(await file.failure()).toBeNull();
  await go(page, "dotazioni");
  await field(page, /Quale classe indica/).selectOption("C");
  await go(page, "variazioni");
  await field(page, "Data di stipula").fill("2026-01-01");
  await field(page, "Decorrenza").fill("2026-01-01");
  await go(page, "canoni");
  await field(page, /Importo mensile scelto/).fill("250");
  await field(page, /importo mensile ipotizzato/).fill("1000");
  await go(page, "imposte");
  await field(page, /Rendita catastale dell’abitazione/).fill("1200");
  await field(page, /rinunciato agli aumenti/).selectOption("yes");
  await field(page, /presentato al Comune/).selectOption("yes");
  await field(page, /residenza e la dimora/).selectOption("yes");
  await go(page, "confronto");
  const card = page.locator(".contractCards .card").first();
  const rows = card.locator(".pair");
  await expect(rows.nth(1)).toContainText("Mensile equivalente 4+4");
  await expect(rows.nth(1)).toContainText("425,16");
  await expect(rows.nth(2)).toContainText("Netto mensile");
  await expect(rows.nth(2)).toContainText("164,52");
  await expect(card).toContainText("1.974,24");
  await expect(card.locator("details")).toHaveCount(0);
  const heading = page.locator("main > .heading");
  await expect(heading).toContainText("non prevede adeguamenti ISTAT");
  await inspect(page, "Confronto-ISTAT", heading, mobile);
  await inspect(page, "Netto-mensile-4-4", card, mobile);
  await page.locator(".footNav a").first().click();
  await field(page, /Attestazione di congruità/).selectOption("none");
  await expect(page.locator(".certEffect")).toContainText("1.660,56");
  await go(page, "confronto");
  await expect(rows.nth(2)).toContainText("26,14");
  await expect(rows.nth(1)).toContainText("250,00");
  await expect(card).not.toContainText(
    /Netto se i benefici|movimenti sul conto/,
  );
});

test("F06-R · tre importi per concordato, prove distinte dal potenziale e 4+4 invariato", async ({
  page,
}, info) => {
  const mobile = await blankHome(page, info, 360);
  await go(page, "dotazioni");
  await field(page, /Quale classe indica/).selectOption("C");
  await field(page, /Come viene affittato/).selectOption("full");
  await field(page, /La cucina comprende/).selectOption("no");
  await field(page, /Hai acquistato arredi per almeno/).selectOption("yes");
  await go(page, "variazioni");
  await field(page, "Data di stipula").fill("2026-01-01");
  await field(page, "Decorrenza").fill("2026-01-01");
  await go(page, "canoni");
  await field(page, /Importo mensile scelto/).fill("250");
  await field(page, /importo mensile ipotizzato/).fill("1000");
  const cards = page.locator(".contractCards .card");
  await expect(cards).toHaveCount(4);
  const maximum = ["300,84", "308,36", "315,88", "323,40"];
  const potential = ["313,92", "321,77", "329,62", "337,46"];
  for (let i = 0; i < 4; i++) {
    const rows = cards.nth(i).locator(":scope > .pair");
    await expect(rows.locator("span")).toHaveText([
      "Canone minimo",
      "Canone massimo",
      "Canone potenziale",
    ]);
    await expect(rows.nth(1)).toHaveClass("pair emphasis");
    await expect(rows.nth(0)).toContainText("98,10");
    await expect(rows.nth(1)).toContainText(maximum[i]);
    await expect(rows.nth(2)).toContainText(potential[i]);
  }
  await expect(page.locator("main")).not.toContainText(
    /Con le prove indicate|Canone scelto|Massimo potenziale/,
  );
  await inspect(
    page,
    "Canoni-tre-importi",
    page.locator(".contractCards"),
    mobile,
  );
  await page.locator(".tabs").getByText("4+4", { exact: true }).click();
  await expect(field(page, /importo mensile ipotizzato/)).toHaveValue(
    /1[.]?000,00/,
  );
  await expect(field(page, /Importo mensile scelto/)).toHaveCount(0);
  await go(page, "imposte");
  await expect(page.locator(".taxRequirements")).toHaveCount(1);
  await expect(page.locator(".taxRequirements")).toContainText("21%");
  await expect(field(page, /rinunciato agli aumenti/)).toHaveValue("yes");
  await field(page, /Rendita catastale dell’abitazione/).fill("1200");
  await go(page, "confronto");
  const free = page.locator(".contractCards .card").last();
  await expect(free).toContainText("7.423,68");
  await expect(free).toContainText("Netto nel 2026");
  await expect(free).not.toContainText("Mensile equivalente 4+4");
});

test("F06-F · requisiti fiscali iniziali, perdite distinte e riapertura delle risposte", async ({
  page,
}, info) => {
  const mobile = await blankHome(page, info, 320);
  await go(page, "dotazioni");
  await field(page, /Quale classe indica/).selectOption("C");
  await go(page, "variazioni");
  await field(page, "Data di stipula").fill("2026-01-01");
  await field(page, "Decorrenza").fill("2026-01-01");
  await go(page, "canoni");
  await field(page, /Importo mensile scelto/).fill("250");
  await go(page, "imposte");
  await field(page, /Rendita catastale dell’abitazione/).fill("1200");
  const sections = page.locator(".taxRequirements");
  await expect(sections.locator("h2")).toHaveText([
    "Cedolare secca agevolata — 10%",
    "Agevolazione IMU nazionale — riduzione del 25%",
    "Ulteriore agevolazione IMU comunale",
  ]);
  const waiver = field(page, /rinunciato agli aumenti/);
  const mode = field(page, /Attestazione di congruità/);
  const residence = field(page, /residenza e la dimora/);
  const declaration = field(page, /presentato al Comune/);
  const result = page.locator(".card").filter({ hasText: "Imposte del 3+2" });
  await expect(sections.locator("select")).toHaveCount(4);
  for (const q of [waiver, residence, declaration])
    await expect(q).toHaveValue("yes");
  await expect(mode).toHaveValue("planned");
  await expect(sections.nth(0)).toContainText("ipotesi");
  await expect(sections.nth(1)).toContainText("0,765%");
  await expect(sections.nth(2)).toContainText("0,36%");
  await expect(sections.getByRole("alert")).toHaveCount(0);
  const check = async (ced, imu, net) => {
    for (const [label, amount] of [
      ["Cedolare secca ·", ced],
      ["IMU annuale", imu],
      ["Guadagno netto finale annuo", net],
    ]) {
      await expect(
        result.locator(".pair").filter({ hasText: label }),
      ).toContainText(amount);
    }
  };
  await check("300,00", "725,76", "1.974,24");
  for (const [i, id] of ["Cedolare", "Nazionale", "Comunale"].entries())
    await inspect(page, "Requisiti-" + id, sections.nth(i), mobile);
  const warning = sections.nth(2).getByRole("alert");
  for (const q of [residence, declaration]) {
    await q.selectOption("no");
    await expect(warning).toContainText("Agevolazione IMU comunale esclusa");
    await expect(warning).toContainText("0,765%");
    await expect(warning).toContainText("1.157,76");
    await expect(sections.nth(2).locator(".pair.emphasis")).toHaveCount(0);
    await check("300,00", "1.542,24", "1.157,76");
    if (q === residence)
      await inspect(
        page,
        "Requisiti-comunale-esclusa",
        sections.nth(2),
        mobile,
      );
    await q.selectOption("yes");
    await check("300,00", "725,76", "1.974,24");
  }
  const from = field(page, /Dal giorno/);
  await from.fill("2026-07-01");
  await expect(warning).toContainText("esclusa per 6 mesi");
  await check("300,00", "1.134,00", "1.566,00");
  await from.fill("");
  await expect(warning).toHaveCount(0);
  await mode.selectOption("one");
  await expect(sections.nth(1)).toContainText("da confermare");
  await check("300,00", "1.542,24", "1.157,76");
  await mode.selectOption("none");
  await expect(sections.nth(1)).toContainText("Riduzione nazionale esclusa");
  await check("630,00", "2.056,32", "313,68");
  await mode.selectOption("planned");
  await waiver.selectOption("no");
  await expect(sections.nth(0).getByRole("alert")).toContainText(
    "né al 10% né al 21%",
  );
  await expect(result).toContainText("solo nell’ipotesi di rinuncia");
  await check("300,00", "725,76", "1.974,24");
  await inspect(page, "Requisiti-rinuncia", sections.nth(0), mobile);
  await go(page, "confronto");
  await expect(page.locator("main")).toContainText(
    "Confronto condizionato alla rinuncia",
  );
  await page.locator(".footNav a").first().click();
  await declaration.selectOption("no");
  await residence.selectOption("");
  await button(page, "Salva").click();
  await expect(page.locator(".toast")).toContainText("salvata");
  await page.reload();
  await page.locator("header .switch").click();
  await page.getByRole("button", { name: /Nuova pratica ·/ }).click();
  if (!(await page.locator('nav a[href="#imposte"]:visible').count()))
    await button(page, "Apri menu").click();
  await page.locator('nav a[href="#imposte"]:visible').first().click();
  await expect(waiver).toHaveValue("no");
  await expect(residence).toHaveValue("");
  await expect(declaration).toHaveValue("no");
  await expect(warning).toContainText("0,765%");
});
