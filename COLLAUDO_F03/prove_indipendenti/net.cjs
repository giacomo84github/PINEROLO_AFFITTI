const { chromium, devices } = require("playwright");
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices["Pixel 7"], deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const hosts = new Set(); p.on("request", (r) => hosts.add(new URL(r.url()).host));
  await p.goto("http://127.0.0.1:4176/PINEROLO_AFFITTI/"); await p.waitForTimeout(1500);
  for (const s of ["panoramica","immobile","superfici","dotazioni","variazioni","canoni","imposte","confronto","documenti","uffici","fonti","scadenze","pratiche"]) { await p.evaluate((k) => (location.hash = k), s); await p.waitForTimeout(800); }
  console.log([...hosts].join(", ")); await b.close();
})();
