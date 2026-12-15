import { K } from "./model.js";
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
// Stessa trasformazione del generatore del GeoJSON, invertita iterativamente.
export function toWorld(meta, x, y) {
  const { pixel, matrice, residui, origine, scala } = meta;
  const weights = pixel.map(([a, b]) => 1 / (1 + (x - a) ** 2 + (y - b) ** 2));
  const total = weights.reduce((a, b) => a + b);
  return origine.map(
    (o, i) =>
      o +
      (x * matrice[0][i] +
        y * matrice[1][i] +
        matrice[2][i] +
        weights.reduce((r, w, j) => r + w * residui[j][i], 0) / total) /
        scala[i],
  );
}
export function toPixel(meta, point) {
  const [[a, b], [c, d]] = meta.matrice;
  let x = 0,
    y = 0;
  for (let i = 0; i < 20; i++) {
    const [u, v] = toWorld(meta, x, y).map(
      (w, j) => (point[j] - w) * meta.scala[j],
    );
    x += (u * d - v * c) / (a * d - b * c);
    y += (v * a - u * b) / (a * d - b * c);
  }
  return [x, y];
}
