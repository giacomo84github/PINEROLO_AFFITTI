const { chromium, devices } = require("playwright");
(async () => {
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const p = await (await b.newContext({ ...devices["Pixel 7"], deviceScaleFactor: 1 })).newPage();
  await p.goto("http://127.0.0.1:4176/PINEROLO_AFFITTI/#immobile"); await p.waitForTimeout(2000);
  await p.locator(".zone").nth(1).scrollIntoViewIfNeeded(); await p.locator(".zone").nth(1).click(); await p.waitForTimeout(500);
  const st = await p.$$eval(".zone", (z) => z.map((e) => { const c = getComputedStyle(e); return [e.getAttribute("aria-pressed"), c.borderColor, c.backgroundColor, c.boxShadow.slice(0, 40)]; }));
  console.log(JSON.stringify(st, null, 0));
  await p.locator(".zones").screenshot({ path: "shots/zone_selezionata.png" });
  await b.close();
})();
