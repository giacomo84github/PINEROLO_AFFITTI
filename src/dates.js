const date = (s) => new Date(s + "T00:00:00Z");
const iso = (d) => d.toISOString().slice(0, 10);
export const days = (s, n) => iso(new Date(+date(s) + n * 86400000));
export const dim = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
export const pad = (n) => String(n).padStart(2, "0");
export function months(s, n) {
  const [y, m, k] = s.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  d.setUTCDate(Math.min(k, dim(d.getUTCFullYear(), d.getUTCMonth() + 1)));
  return iso(d);
}
// Il giorno precedente all’anniversario si calcola prima di normalizzare
// il mese, così il 29 febbraio termina il 28 anche negli anni non bisestili.
export function endOfTerm(start, years) {
  const [y, m, d] = start.split("-").map(Number);
  return iso(new Date(Date.UTC(y + years, m - 1, d - 1)));
}
function easter(y) {
  const f = Math.floor,
    a = y % 19,
    b = f(y / 100),
    c = y % 100,
    d = f(b / 4),
    e = b % 4,
    g = f((b - f((b + 8) / 25) + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30,
    l = (32 + 2 * e + 2 * f(c / 4) - h - (c % 4)) % 7,
    m = f((a + 11 * h + 22 * l) / 451);
  return days(y + "-03-22", h + l - 7 * m);
}
export function holiday(s) {
  const y = +s.slice(0, 4);
  return (
    [0, 6].includes(date(s).getUTCDay()) ||
    "01-01 01-06 04-25 05-01 06-02 08-15 11-01 12-08 12-25 12-26"
      .split(" ")
      .includes(s.slice(5)) ||
    s === days(easter(y), 1) ||
    (y >= 2026 && s.endsWith("-10-04"))
  );
}
export function workday(s) {
  while (holiday(s)) s = days(s, 1);
  return s;
}
export function calendar(p, type) {
  const lib = type === "4+4",
    start = p.start,
    year = +start.slice(0, 4);
  const events = [];
  function add(id, raw, title, tax = false) {
    if (raw)
      events.push({
        id,
        raw,
        title,
        date: tax ? workday(raw) : raw,
        holiday: holiday(raw),
      });
  }
  const rli = days(p.sign < start ? p.sign : start, 30);
  add(
    "rli",
    rli,
    "Registrazione RLI " + (lib ? "L1" : "L2") + " e opzione cedolare",
    true,
  );
  if (p.registered) {
    add(
      "notice",
      days(p.registered, 60),
      "Comunicazione a conduttore e amministratore",
    );
    if (!lib)
      add(
        "res",
        days(p.registered, 30),
        "Richiesta di residenza · in difetto inviare diffida",
      );
  }
  if (!lib && p.demand)
    add(
      "diff",
      days(p.demand, 30),
      "Fine diffida · segnalazione al Comune se inadempiente",
    );
  if (p.move) add("move", days(p.move, 20), "Dichiarazione anagrafica");
  if (!lib)
    add(
      "declaration",
      year + 1 + "-06-30",
      "Dichiarazione IMU telematica e sostitutiva comunale con contratto e attestazione",
      true,
    );
  if (p.end && !lib)
    add(
      "loss",
      +p.end.slice(0, 4) + 1 + "-06-30",
      "Comunicazione perdita agevolazioni e variazione IMU",
      true,
    );
  for (const [key, name] of [
    ["end", "risoluzione"],
    ["transfer", "cessione · 67 €"],
    ["revision", "rinegoziazione · consigliata"],
  ]) {
    if (p[key]) add(key, days(p[key], 30), "RLI " + name, true);
  }
  const horizon = Math.max(
    year + Number(p.years),
    Number(p.year) + Number(p.years),
  );
  for (
    let i = 1, n = +type[0];
    i <= 3 || year + n <= horizon;
    i++, n += lib ? (i === 2 ? 4 : Number(p.renewYears) || 4) : 2
  ) {
    const exp = endOfTerm(start, n);
    if (p.end && exp > p.end) break;
    add(
      "cancel" + i,
      months(exp, -6),
      i === 1
        ? "Ricezione disdetta motivata · art. 3"
        : "Ricezione rinnovo o rinuncia",
    );
    add(
      "expiry" + i,
      exp,
      i +
        "ª scadenza · " +
        (i === 1 && !lib ? "proroga di diritto" : "rinnovo tacito") +
        " salvo disdetta",
    );
    add(
      "extend" + i,
      days(exp, 30),
      "RLI proroga e conferma cedolare · Q-21",
      true,
    );
  }
  for (let y = year; y <= horizon; y++) {
    if (p.end && y > Number(p.end.slice(0, 4)) + 1) break;
    for (const [id, day, label] of [
      ["imu1", "06-16", "Acconto IMU · 3918"],
      ["imu2", "12-16", "Saldo IMU · 3918"],
      [
        "income",
        "09-30",
        "Dichiarazione redditi e detrazioni · verificare la data annuale",
      ],
      ["ced1", "06-30", "Saldo 1842 e primo acconto 1840 se dovuto"],
      ["ced2", "11-30", "Secondo acconto o unico · 1841 se dovuto"],
      ["late", "07-30", "Alternativa al 30 giugno · +0,40%"],
    ]) {
      if (y !== year || id.startsWith("imu"))
        add(id + y, y + "-" + day, label, true);
    }
    const ann = endOfTerm(start, y - year + 1);
    if (!p.end || ann <= p.end)
      add(
        "cost" + y,
        ann,
        "Rendiconto oneri" +
          (+p.deposit && (lib || +type[0] < 5)
            ? " e interessi sul deposito"
            : ""),
      );
  }
  return events.sort((a, b) => a.date.localeCompare(b.date));
}
