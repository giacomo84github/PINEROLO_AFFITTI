import streets from "../data/strade.json" with { type: "json" };
import offices from "../../DOCUMENTAZIONE/ELENCO_UFFICI.json" with { type: "json" };

const clean = (s) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\b(pinerolo|to|10064)\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const index = Object.entries(streets).map(([street, list]) => ({
  street,
  key: clean(street),
  numbers: list.split(" "),
}));
export function lookup(text) {
  const str = clean(text);
  const exact = index.find((x) => x.key === str);
  const match = exact ? null : str.match(/^(.*?)\s+(\d+)(?:\s*([a-z]))?$/);
  const query = match ? match[1] : str;
  const number = match ? match[2] + (match[3] || "").toUpperCase() : "";
  if (query.length < 2) return [];
  const terms = query.split(" ");
  const results = index
    .filter((x) =>
      terms.every((t) => x.key.split(" ").some((w) => w.startsWith(t))),
    )
    .sort((a, b) => Number(b.key === query) - Number(a.key === query));
  return results.slice(0, 8).map((x) => {
    const office = offices.uffici.find((o) => {
      const street = clean(o.indirizzo.via.split(/\d/)[0]);
      return (
        o.indirizzo.comune === "Pinerolo" &&
        [
          x.key,
          ...({
            "via enrico cravero": ["via cravero"],
            "via carlo demo": ["via demo"],
            "via vincenzo virginio": ["via virginio"],
          }[x.key] || []),
        ].includes(street)
      );
    });
    const exactPoint =
      office &&
      number &&
      clean(office.indirizzo.via) === x.key + " " + number.toLowerCase() &&
      ["edificio", "civico"].includes(office.coordinate.precisione);
    return {
      street: x.street,
      number,
      found: x.numbers.includes(number),
      name: (x.street + " " + number).trim(),
      point: office
        ? {
            lat: office.coordinate.lat,
            lon: office.coordinate.lon,
            level: exactPoint
              ? "Edificio"
              : "Riferimento sulla via, civico non localizzato",
          }
        : null,
    };
  });
}
export function photonResults(body) {
  return (body?.features || []).flatMap(({ geometry, properties: s }) => {
    const [lon, lat] = geometry?.coordinates || [];
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      clean(s.city || s.locality || "") !== "" ||
      !/\bpinerolo\b/i.test(s.city || s.locality || "") ||
      (!s.street && !s.name)
    )
      return [];
    return [
      {
        lon,
        lat,
        level: s.housenumber
          ? "Civico indicativo"
          : "Solo via, verifica il civico",
        name: [s.street || s.name, s.housenumber].filter(Boolean).join(" "),
      },
    ];
  });
}
export async function searchOnline(address, signal) {
  const url = new URL("https://photon.komoot.io/api/");
  url.search = new URLSearchParams({
    q: address.replace(/,?\s*pinerolo\s*$/i, "") + ", Pinerolo, Italia",
    limit: 6,
    lon: 7.33,
    lat: 44.886,
  });
  const response = await fetch(url, {
    signal,
    credentials: "omit",
    referrerPolicy: "no-referrer",
    cache: "no-store",
  });
  if (!response.ok) throw Error();
  return photonResults(await response.json());
}
