const { chromium, devices } = require("playwright");
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices["Pixel 7"], deviceScaleFactor: 1 }); const p = await ctx.newPage();
  await p.goto("http://127.0.0.1:4176/PINEROLO_AFFITTI/"); await p.waitForTimeout(1500);
  for (const s of ["panoramica", "dotazioni", "imposte", "fonti", "documenti"]) {
    await p.evaluate((k) => (location.hash = k), s); await p.waitForTimeout(600);
    const r = await p.evaluate(() => {
      const out = {};
      for (const e of document.querySelectorAll("button, a, input[type=checkbox], input[type=radio], select")) {
        const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) continue;
        if (r.height < 24 || r.width < 24) {
          const inline = e.tagName === "A" && e.closest("p, li, td");
          const lab = e.closest("label"); const lr = lab?.getBoundingClientRect();
          const k = e.tagName + (e.type ? ":" + e.type : "") + (inline ? "(inline)" : "") + (lab && lr.height >= 24 ? "(label>=24)" : "") + " " + Math.round(r.width) + "x" + Math.round(r.height);
          out[k] = (out[k] || 0) + 1;
        }
      }
      return out;
    });
    console.log(s, JSON.stringify(r));
  }
  await b.close();
})();
