import { K, surfaces, recent } from "../model.js";
const topics = [
  [
    "Parcheggi e pertinenze",
    [
      [
        "parking",
        "Quale parcheggio è incluso?",
        [
          ["1a", "Box singolo o posto coperto esclusivo"],
          ["1b", "Posto scoperto condominiale condiviso"],
          ["private", "Posto scoperto condominiale esclusivo"],
        ],
      ],
      ["2", "C’è una cantina a uso esclusivo?"],
      ["3", "C’è un sottotetto o una soffitta a uso esclusivo?"],
      [
        "green",
        "Quale spazio esterno è disponibile?",
        [
          ["7a", "Verde condominiale"],
          ["7b", "Verde o cortile esclusivo"],
        ],
      ],
      ["18", "C’è un balcone o terrazzo verandato senza elementi radianti?"],
    ],
  ],
  [
    "Riscaldamento e climatizzazione",
    [
      [
        "heating",
        "Come si riscalda la casa?",
        [
          ["4b", "Autonomo"],
          ["valves", "Centralizzato con valvole e contacalorie"],
          ["4a", "Centralizzato senza valvole"],
        ],
      ],
      [
        "cooling",
        "Quale climatizzatore è presente?",
        [
          ["5a", "Impianto fisso"],
          ["5b", "Mobile"],
        ],
      ],
      ["8", "L’alloggio è allacciato alla rete del gas?"],
      [
        "12",
        "Ci sono doppi vetri su tutte le aperture esterne, escluse quelle sulle verande?",
      ],
    ],
  ],
  [
    "Ascensore e accessibilità",
    [
      [
        "lift",
        "Come si raggiunge l’alloggio?",
        [
          ["6a", "Con ascensore"],
          ["6b", "Senza ascensore, piano terra o rialzato"],
          ["6c", "Senza ascensore, primo piano"],
          ["6e", "Mansarda con ascensore al piano sotto"],
        ],
      ],
      ["6d", "Lo stabile ha sistemi per superare le barriere architettoniche?"],
      ["19", "Ci sono due ingressi sullo stesso piano?"],
    ],
  ],
  [
    "Sicurezza e impianti",
    [
      ["10", "Ci sono videocitofono o videosorveglianza?"],
      ["11", "La porta è blindata con telaio metallico?"],
      ["9", "L’antenna satellitare centralizzata arriva nell’alloggio?"],
    ],
  ],
  ["Bagni e lavanderia", [["16", "C’è un locale lavanderia con lavabo?"]]],
  [
    "Trasporti",
    [
      [
        "20",
        "C’è una fermata di bus extraurbano o una stazione ferroviaria entro 800 m?",
      ],
    ],
  ],
  [
    "Interventi edilizi ed energetici",
    [
      [
        "21",
        "Sono stati fatti, deliberati o avviati lavori per migliorare l’efficienza energetica?",
      ],
      [
        "22",
        "Ci sono interventi Sismabonus, anche solo deliberati o in corso?",
      ],
      [
        "23",
        "Nell’alloggio sono state eliminate barriere secondo la legge sull’accessibilità?",
      ],
    ],
  ],
];
export const canonical = (k) => ({ private: "1a", valves: "4b" })[k] || k;

const linked = {
  B: "parking",
  Pc: "parking",
  C: "2",
  So: "3",
  Sc: "green",
  Ve: "18",
  altro: "parking",
};
const positive = (p, k) => +p[k] > 0;
const specifiedZero = (p, k) => p[k] !== "" && +p[k] === 0;
const covered = (p) => positive(p, "B") || positive(p, "Pc");

// La superficie descrive lo spazio. Solo i requisiti aggiuntivi danno punti.
export function questionsFor(p) {
  const area = surfaces(p).home;
  return topics.map(([title, list]) => [
    title,
    list.flatMap((q) => {
      const [key, , opts] = q;
      if (key === "parking") {
        if (covered(p)) {
          const part =
            +p.B && +p.Pc
              ? "Il box o il posto coperto indicati sono"
              : +p.B
                ? "Il box indicato è"
                : "Il posto coperto indicato è";
          return [
            [
              key,
              part + " a uso esclusivo?",
              [["1a", "Sì"], ...(+p.altro ? opts.slice(1) : [])],
            ],
          ];
        }
        if (+p.altro)
          return [
            [
              key,
              "Quale parcheggio è compreso fra gli spazi indicati?",
              ["B", "Pc"].every((k) => specifiedZero(p, k))
                ? opts.slice(1)
                : opts,
            ],
          ];
        if (["B", "Pc", "altro"].every((k) => specifiedZero(p, k))) return [];
        if (["B", "Pc"].every((k) => specifiedZero(p, k)))
          return [
            [
              key,
              "Come si usa il posto scoperto in cortile condominiale?",
              opts.slice(1),
            ],
          ];
      }
      if (key === "green" && +p.Sc) return [];
      if (key === "green" && specifiedZero(p, "Sc"))
        return [[key, "C’è un’area verde condominiale?", [opts[0]]]];
      if (key === "19" && area <= K.doppioIngresso) return [];
      const detail = {
        2: ["C", "La cantina indicata è a uso esclusivo?"],
        3: ["So", "La soffitta indicata è a uso esclusivo?"],
        18: [
          "Ve",
          "La veranda indicata è un balcone o un terrazzo senza elementi radianti?",
        ],
      }[key];
      if (detail && specifiedZero(p, detail[0])) return [];
      if (detail && +p[detail[0]]) return [[key, detail[1]]];
      return [q];
    }),
  ]);
}
export function featureValue(p, [key, , choices]) {
  const stored = p.answers["feature" + key];
  if (
    stored !== undefined &&
    (!choices ||
      !stored ||
      stored === "no" ||
      choices.some(([id]) => id === stored))
  )
    return stored;
  if (!choices) return p.items.includes(key) ? "yes" : "";
  return choices.find(([id]) => p.items.includes(canonical(id)))?.[0] || "";
}
export function updateArea(p, k, v) {
  const change = { [k]: v },
    key = linked[k],
    slot = "feature" + key;
  if (!key) return change;
  // Togliendo la pertinenza si annulla anche la risposta che la riguardava.
  if ((+p[k] > 0 && !+v) || (p[k] === "" && v !== "" && !+v)) {
    let ids = [key];
    if (key === "parking") {
      if (k === "altro") {
        ids = ["1b", ...(p.answers[slot] === "private" ? ["1a"] : [])];
      } else if (covered({ ...p, ...change }) || p.answers[slot] === "private")
        return change;
      else ids = ["1a"];
    }
    if (key === "green") ids = ["7b"];
    if (
      !p.items.some((id) => ids.includes(id)) &&
      p.answers[slot] &&
      !["no", ""].includes(p.answers[slot])
    )
      return change;
    change.items = p.items.filter((id) => !ids.includes(id));
    change.answers = { ...p.answers, [slot]: "" };
  }
  return change;
}
export function linkedItems(p) {
  let items = p.items.slice();
  if (+p.Sc) items = [...items.filter((k) => k !== "7a" && k !== "7b"), "7b"];
  return items;
}
export function furnitureAnswer(p) {
  const a = p.answers;
  if (a.furnitureProof !== undefined) return a.furnitureProof;
  if (a.purchase === "no") return "no";
  if (a.purchase !== "yes" || !p.bought || p.costE === "" || !p.sign) return "";
  if (+p.costE < K.arredo || !recent(p.bought, p.sign, K.anni.e)) return "no";
  return p.documented ? "yes" : "";
}
export function pendingEquipment(p) {
  const a = p.answers;
  const open = questionsFor(p).flatMap(([, qs]) =>
    qs.filter((q) => !featureValue(p, q)).map((q) => q[1]),
  );
  if (a.furnishing === "full" && !a.kitchen)
    open.push("Dotazione della cucina");
  if (["part", "full", "kitchen"].includes(a.furnishing) && !furnitureAnswer(p))
    open.push("Acquisto documentabile degli arredi");
  if (p.items.includes("21") && !p.effDate)
    open.push("Data degli interventi energetici");
  if (p.study && !p.future) open.push("Classe finale documentata");
  if (!a.renovation) open.push("Ristrutturazione");
  else if (a.renovation === "yes" && (!p.works || p.costC === ""))
    open.push("Data e costo dei lavori");
  if (!p.built) open.push("Ultimazione dell’edificio");
  return open;
}
