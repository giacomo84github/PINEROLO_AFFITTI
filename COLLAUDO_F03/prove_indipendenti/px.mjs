import fs from "node:fs";
import { toPixel } from "../../src/geo.js";
const g = JSON.parse(fs.readFileSync("../../public/zone.geojson"));
const out = g.features.map((f) => { const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates; return { z: f.properties.zona, rings: polys.map((p) => p[0].map((c) => toPixel(g.metadata, c))) }; });
const pts = JSON.parse(fs.readFileSync("../../test/zone.json")).map((p) => ({ ...p, px: toPixel(g.metadata, p.point) }));
fs.writeFileSync("px.json", JSON.stringify({ out, pts }));
