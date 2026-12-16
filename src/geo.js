// La posizione serve esclusivamente a disegnare il punto sulla carta.
export function locate(geo, point) {
  const [x, y] = toPixel(geo.metadata, point);
  return { x, y, onMap: x >= 0 && x <= 14291 && y >= 0 && y <= 5079 };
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
