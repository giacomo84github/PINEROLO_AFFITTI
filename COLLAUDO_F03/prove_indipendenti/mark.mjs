import fs from "node:fs";
import { toPixel, locate } from "../../src/geo.js";
const g = JSON.parse(fs.readFileSync("../../public/zone.geojson"));
const rows = fs.readFileSync("punti_nominatim.tsv", "utf8").trim().split("\n").map((l) => l.split("\t"));
const out = rows.map(([q, lat, lon]) => ({ q, lat: +lat, lon: +lon, px: toPixel(g.metadata, [+lon, +lat]), z: locate(g, [+lon, +lat]) }));
fs.writeFileSync("marks.json", JSON.stringify(out));
for (const o of out) console.log(o.q, "\tzona", o.z.zone, "dist", Math.round(o.z.dist), o.z.warning || "", "\tpx", o.px.map((v) => Math.round(v / 2)).join(","));
