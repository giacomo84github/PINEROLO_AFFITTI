// Classificatore storico, solo per le prove geometriche F01/F02.
import { K } from "../src/model.js";
const xy = ([x, y]) => [x * 79000, y * 111130];
function ring(point, coords) {
  let inside = false,
    min = Infinity;
  const [x, y] = xy(point);
  for (let i = 1; i < coords.length; i++) {
    const [a, b] = xy(coords[i - 1]),
      [c, d] = xy(coords[i]);
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a)
      inside = !inside;
    const dx = c - a,
      dy = d - b;
    const t = Math.max(
      0,
      Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1)),
    );
    min = Math.min(min, Math.hypot(x - a - dx * t, y - b - dy * t));
  }
  return { inside, min };
}
export function locate(geo, point) {
  const areas = geo.features.map(({ geometry: g }) => {
    const polygons = (
      g.type === "Polygon" ? [g.coordinates] : g.coordinates
    ).map((poly) => poly.map((r) => ring(point, r)));
    return {
      inside: polygons.some(
        ([ext, ...holes]) => ext.inside && !holes.some((h) => h.inside),
      ),
      min: Math.min(...polygons.flat().map((r) => r.min)),
    };
  });
  if (!areas[2].inside) return { error: "E-FUORI-AMBITO" };
  const zone = areas[0].inside ? 1 : areas[1].inside ? 2 : 3;
  const dist = Math.min(areas[0].min, areas[1].min);
  const boundary = dist < K.confine;
  const proposed = boundary
    ? zone === 1 && areas[1].min < K.confine
      ? 2
      : 3
    : zone;
  return { zone, dist, proposed, warning: boundary ? "W-ZONA-CONFINE" : null };
}
