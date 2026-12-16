import React, { useEffect, useRef, useState } from "react";
import { MapPin, Search } from "lucide-react";
import {
  Page,
  Card,
  Input,
  Check,
  Grid,
  Rules,
  Stats,
  Source,
  Link,
  fmt,
  pct,
  useApp,
} from "../ui.jsx";
import { K, labels, elements, energy, score, certItems } from "../model.js";
import { Zone } from "../Property.jsx";
import { lookup, searchOnline } from "./address.js";
import { impact } from "./decisions.js";
import { Ask, Pair, Note, State, Technical, signed, sqm } from "./Common.jsx";

export function Address() {
  const { p, patch, advanced } = useApp();
  const [results, set] = useState([]),
    [message, say] = useState("");
  const query = useRef();
  useEffect(() => () => query.current?.abort(), []);
  const mark = (x) => {
    patch({ address: x.name, lat: x.lat, lon: x.lon });
    set([]);
    say(x.level + ". Guarda il punto sulla carta e scegli la zona a mano.");
  };
  function locate(x) {
    if (x.point) mark({ ...x, ...x.point });
    else {
      patch({ address: x.name, lat: "", lon: "" });
      set([]);
      say(
        "Via trovata nell’indice. Cerca la posizione online o tocca la carta.",
      );
    }
    if (x.number && !x.found)
      say(
        "Civico non trovato nell’indice. " +
          (x.point ? "Punto indicativo sulla via. " : "") +
          "Verifica il numero oppure cerca online.",
      );
  }
  const local = () => {
    query.current?.abort();
    query.current = null;
    const hits = lookup(p.address);
    if (hits.length === 1) return locate(hits[0]);
    set(hits);
    say(
      hits.length
        ? "Scegli un indirizzo."
        : "Nessuna corrispondenza locale. Controlla la via, cerca online o tocca la carta.",
    );
  };
  const online = async () => {
    query.current?.abort();
    const c = (query.current = new AbortController());
    set([]);
    say("Ricerca in corso…");
    const timer = setTimeout(() => c.abort(), 12000);
    try {
      const data = await searchOnline(p.address, c.signal);
      if (query.current !== c) return;
      set(data);
      say(
        data.length
          ? "Seleziona il risultato corretto."
          : "Indirizzo non trovato a Pinerolo. Verifica la via o tocca la carta.",
      );
    } catch {
      if (query.current === c)
        say(
          "Servizio non disponibile. Usa l’indice locale, il GPS o la carta.",
        );
    } finally {
      clearTimeout(timer);
    }
  };
  return (
    <Page
      title="Immobile e zona"
      sub="Per un alloggio a Pinerolo affittato da un privato a uso abitativo."
    >
      <Card title="Dove si trova la casa?">
        <Input
          k="address"
          type="text"
          label="Via e numero civico"
          placeholder="Es. Via Enrico Cravero 12"
          on={(address) => {
            query.current?.abort();
            query.current = null;
            patch({ address, lat: "", lon: "" });
            say("");
            set([]);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") local();
          }}
        />
        <div className="row">
          <button
            className="primary"
            disabled={!p.address.trim()}
            onClick={local}
          >
            <Search size={17} />
            Cerca indirizzo
          </button>
          <button
            disabled={!p.address.trim() || message === "Ricerca in corso…"}
            onClick={online}
          >
            Cerca online
          </button>
        </div>
        <small>
          La ricerca locale usa lo stradario ANNCSU del 2025 e i punti
          disponibili in rubrica. Solo «Cerca online» invia l’indirizzo a Photon
          di komoot, su dati OpenStreetMap.
        </small>
        {message && (
          <Note>
            <span role="status">{message}</span>
          </Note>
        )}
        {results.map((x, i) => (
          <button
            key={i}
            className="result"
            onClick={() => (x.level ? mark(x) : locate(x))}
          >
            <MapPin size={16} />
            {x.name} ·{" "}
            {x.level ||
              (!x.number
                ? "Via"
                : x.found
                  ? "Civico in elenco"
                  : "Civico da verificare")}
          </button>
        ))}
        <Input k="name" type="text" label="Nome pratica" />
        <details>
          <summary>Verifica l’ambito della locazione</summary>
          <Check
            k="company"
            label="Affitto come impresa, ente, grande proprietà o nell’esercizio di una professione"
          />
          <Check
            k="excluded"
            label="Immobile fuori Pinerolo, affitto parziale, breve, transitorio, studenti, turismo, sublocazione o uso diverso"
          />
          <Check
            k="tenantCompany"
            label="L’inquilino affitta per la propria attività professionale o impresa"
          />
          <Input
            k="category"
            label="Categoria catastale"
            options={Array.from({ length: 11 }, (_, i) => "A/" + (i + 1))}
          />
          {advanced && <Rules ids="AMB CED-01 CED-02 CED-03" />}
        </details>
        {(p.company || p.excluded || p.category === "A/10") && (
          <Note alert>
            La simulazione non copre questa locazione. Verifica con
            un’associazione prima di procedere.
          </Note>
        )}
        {p.tenantCompany && (
          <Note alert>
            L’accesso alla cedolare è controverso per questo inquilino. Gli
            importi sono ipotetici.
          </Note>
        )}
      </Card>
      <Zone />
    </Page>
  );
}

const zeroNotes = {
  Pc: "L’accordo assegna l’80% al box. Un posto coperto non chiuso resta escluso nella lettura prudente. Se esclusivo può dare punti per il parcheggio.",
  Ve: "La veranda non ha un coefficiente autonomo. Un balcone o terrazzo verandato senza riscaldamento può dare un punto.",
  altro:
    "Manca un coefficiente specifico. Il parcheggio scoperto nel cortile condominiale può concorrere al punteggio.",
};
const names = {
  ...labels,
  A: "Abitazione, esclusi muri e pertinenze",
  Mh: "Mansarda alta almeno 1,60 m",
  Ml: "Mansarda sotto 1,60 m",
};
export function Areas() {
  const { p, r, safe, advanced } = useApp(),
    a = r.a;
  const side = Object.keys(labels).filter((k) => k !== "A");
  const input = (k) => (
    <Input
      key={k}
      k={k}
      label={names[k]}
      unit="m²"
      help={
        k === "A"
          ? null
          : zeroNotes[k] && !a.k[k]
            ? zeroNotes[k]
            : fmt(a.k[k] * 100, 0) +
              "% · " +
              sqm(a.parts[k]) +
              (k === "Sc" ? " al massimo quanto l’alloggio" : "")
      }
    />
  );
  return (
    <Page
      title="Superfici"
      sub="Misura il pavimento al netto dei muri. Inserisci ogni spazio una volta sola."
    >
      <Card title="Metri quadrati calpestabili">
        <Grid>{["A", "Te", "Ba", "B", "C", "So"].map(input)}</Grid>
        <details
          open={
            side
              .slice(0, 2)
              .concat(["Sc", "Pc", "Ve", "altro"])
              .some((k) => +p[k] > 0) || undefined
          }
        >
          <summary>Mansarda, giardino, posti auto e altri spazi</summary>
          <Grid>{["Mh", "Ml", "Sc", "Pc", "Ve", "altro"].map(input)}</Grid>
        </details>
      </Card>
      <Card title="Superficie usata per l’affitto">
        <Pair label="Abitazione reale con mansarda">{sqm(a.home)}</Pair>
        <Pair label="Abitazione ponderata">
          {sqm(+a.parts.A + a.parts.Ml + a.parts.Mh)}
        </Pair>
        <Pair label="Pertinenze ponderate">
          {sqm(a.conv - a.parts.A - a.parts.Ml - a.parts.Mh)}
        </Pair>
        <Pair label="Superficie convenzionale">{sqm(a.conv)}</Pair>
        <Pair label="Maggiorazione dimensionale">{pct(a.lift)}</Pair>
        <Pair label="Superficie convenzionale maggiorata" bold>
          {sqm(a.mq)}
        </Pair>
        <p>
          Fino a 41 m² si aggiunge il 30%, oltre 41 e fino a 51 il 25%, oltre 51
          e fino a 67 il 20%. Oltre 67 e fino a 80 si usano 80,40 m². Oltre 80
          vale la superficie calcolata.
        </p>
        <Note alert={!!a.warnings.length}>
          Superando 41, 51 o 80 m², anche di poco, il valore finale può scendere
          perché cambia la regola per l’intero alloggio. Verifica le misure con
          i firmatari.
        </Note>
        {advanced && (
          <>
            <Input
              k="contractArea"
              label="Superficie indicata nel contratto"
              unit="m²"
            />
            {+p.contractArea > 0 && (
              <p>
                Scostamento {pct(a.delta)} · soglia {a.tolerance}% ·{" "}
                {a.change ? "Rivedere il canone" : "Canone invariato"}
              </p>
            )}
            <Rules ids="SUP MAG-A" />
            <Link to="fonti">Interpretazioni alternative delle superfici</Link>
          </>
        )}
      </Card>
      {side.some((k) => +p[k]) && (
        <Card title="Quanto incide ogni spazio?">
          <p>
            Ricalcolo del massimo potenziale per {r.focus.q.type} con e senza
            ciascuno spazio. Se togli una pertinenza si esclude anche la sua
            dotazione collegata. Le differenze non si sommano.
          </p>
          {side
            .filter((k) => +p[k])
            .map((k) => {
              const delta = impact(safe, r.focus.q.type, k, r.focus.peak);
              return (
                <article key={k}>
                  <h3>{names[k]}</h3>
                  <Pair label="Reale × coefficiente">
                    {sqm(p[k])} × {fmt(a.k[k], 2)}
                  </Pair>
                  <Pair label="Contributo convenzionale">
                    {sqm(a.parts[k])}
                  </Pair>
                  {!a.k[k] && <p>{zeroNotes[k]}</p>}
                  {delta ? (
                    <>
                      <Pair label="Variazione del punteggio">
                        {fmt(delta.points, 1)}
                      </Pair>
                      <Pair label="Variazione mensile" bold>
                        {signed(delta.diff)}
                      </Pair>
                      <Pair label="Variazione annuale">
                        {signed(delta.annual)}
                      </Pair>
                      {a.lift !== delta.before.lift && (
                        <small>
                          La maggiorazione cambia dal {pct(delta.before.lift)}{" "}
                          al {pct(a.lift)}.
                        </small>
                      )}
                    </>
                  ) : (
                    <Link to={p.zone ? "superfici" : "immobile"}>
                      Completa zona e abitazione per vedere gli importi
                    </Link>
                  )}
                </article>
              );
            })}
        </Card>
      )}
    </Page>
  );
}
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
const canonical = (k) => ({ private: "1a", valves: "4b" })[k] || k;
function Feature({ question: [key, label, choices] }) {
  const { p, patch, r } = useApp();
  const ids = choices ? choices.map(([k]) => canonical(k)) : [key];
  const picked = ids.find((k) => p.items.includes(k));
  const slot = "feature" + key;
  const current = p.answers[slot] ?? (choices ? picked : picked ? "yes" : "");
  const blocked = key === "19" && r.a.home <= K.doppioIngresso;
  const help = blocked
    ? "Conta solo se l’alloggio supera 100 m²."
    : picked && r.s.points[picked]
      ? "+" +
        fmt(r.s.points[picked], 1) +
        " punti" +
        (certItems.includes(picked) && p.cert !== "two"
          ? " con attestazione bilaterale"
          : "")
      : picked
        ? "Non cumulabile o requisito da verificare."
        : key === "heating"
          ? "Per pannelli radianti verifica la deroga per impossibilità tecnica."
          : null;
  return (
    <Input
      label={label}
      k="choice"
      obj={{ choice: current }}
      help={help}
      options={[
        ["", "Non lo so"],
        ...(choices || [["yes", "Sì"]]),
        ["no", choices ? "Nessuno di questi" : "No"],
      ]}
      on={(v) => {
        const items = p.items.filter((id) => !ids.includes(id));
        if (v && v !== "no") items.push(choices ? canonical(v) : key);
        patch({ items, answers: { ...p.answers, [slot]: v, reviewed: "" } });
      }}
    />
  );
}
export function Equipment() {
  const { p, answer, patch, r, safe, advanced } = useApp();
  const a = p.answers,
    s = r.s;
  const next = s.band === 3 ? 4.5 : s.band === 2 ? 6 : 8;
  const suggestions = topics
    .flatMap(([, qs]) => qs)
    .flatMap(([k, , opts]) => {
      const ids = opts ? opts.map(([id]) => canonical(id)) : [k];
      return [...new Set(ids)]
        .filter((id) => !p.items.includes(id))
        .map((id) => {
          const sim = {
            ...safe,
            ...r.focus.plan?.params,
            cert: "two",
            interventions: true,
            items: [...safe.items.filter((v) => !ids.includes(v)), id],
          };
          const delta = score(sim).P - s.P;
          return { id, delta };
        });
    })
    .filter((x) => x.delta > 0)
    .sort((a, b) => b.delta - a.delta);
  return (
    <Page
      title="Dotazioni"
      sub="Indica quello che sai. Puoi proseguire anche se devi ancora verificare qualche caratteristica."
    >
      <Card className="quality">
        <Stats
          list={[
            ["Punti", fmt(s.P, 1)],
            ["Elementi", s.N],
            ["Fascia", ["", "Alta", "Media", "Base"][s.band]],
          ]}
        />
        <div className="meter">
          <i style={{ width: Math.min(100, (s.P / 8) * 100) + "%" }} />
        </div>
        <p>
          {s.j
            ? "Dotazioni superiori raggiunte. Potenziale +10% con attestazione bilaterale."
            : s.band === 1
              ? "Per il 10% aggiuntivo servono almeno 8 punti e 9 elementi."
              : "Mancano " +
                fmt(next - s.P, 1) +
                " punti per salire di fascia."}
        </p>
        {!s.j && (
          <details>
            <summary>Quali caratteristiche possono aiutare?</summary>
            <p>
              Verifica solo quelle realmente presenti. Gli incrementi sono
              calcolati uno alla volta.
            </p>
            {suggestions.map(({ id, delta }) => (
              <Pair key={id} label={elements[id][0]}>
                +{fmt(delta, 1)}
              </Pair>
            ))}
          </details>
        )}
      </Card>
      <Card title="Energia">
        <Input
          k="ape"
          label="Quale classe indica l’attestato energetico (APE)?"
          options={[
            ["", "Non lo so ancora"],
            ...Object.keys(K.energia).filter((k) => k !== "Assente"),
            ["Assente", "APE effettivamente assente"],
          ]}
        />
        <p>
          {!p.ape && !(p.study && p.future)
            ? "Non applichiamo penalità per una risposta mancante. Mostriamo una stima neutra da verificare."
            : energy(safe) < 0
              ? "Riduzione obbligatoria del 5%. Verifica anche l’obbligo di consegnare l’APE."
              : energy(safe) > 0
                ? "Possibile aumento del " +
                  energy(safe) +
                  "%, alternativo alla nuova costruzione."
                : "Nessuna variazione energetica."}
        </p>
        {p.study && !p.future && (
          <State>
            La classe finale è da documentare. Fino ad allora usiamo la classe
            attuale, se nota.
          </State>
        )}
        <Check
          k="study"
          label="Lavori condominiali in corso con studio di fattibilità approvato"
        />
        {p.study && (
          <Input
            k="future"
            label="Classe finale documentata"
            options={[
              ["", "Da documentare"],
              ...Object.keys(K.energia).filter((k) => k !== "Assente"),
            ]}
          />
        )}
      </Card>
      <Card title="Cucina e arredamento">
        {a.furnishing === "conflict" && (
          <Note alert>
            La pratica precedente sommava due arredi incompatibili. Finché non
            scegli, il calcolo esclude entrambi. In Canoni trovi le alternative.
          </Note>
        )}
        <Ask
          k="furnishing"
          on={(v) => patch({ answers: { ...a, furnishing: v, reviewed: "" } })}
          label="Come viene affittato l’alloggio?"
          options={[
            ["none", "Non arredato"],
            ["part", "Parzialmente arredato"],
            ["kitchen", "Solo cucina completa con frigo e lavatrice"],
            ["full", "Completamente arredato"],
            ...(a.furnishing === "conflict"
              ? [["conflict", "Scelta precedente da correggere"]]
              : []),
          ]}
        />
        {a.furnishing === "full" && (
          <Ask
            k="kitchen"
            label="La cucina comprende frigorifero e lavatrice?"
          />
        )}
        {["part", "full", "kitchen"].includes(a.furnishing) && (
          <>
            <Ask k="purchase" label="Hai acquistato arredi per questa casa?" />
            {a.purchase === "yes" && (
              <Grid>
                <Input
                  type="date"
                  k="bought"
                  label="Quando hai acquistato gli arredi?"
                />
                <Input k="costE" label="Quanto sono costati?" unit="€" />
              </Grid>
            )}
            <p>
              Arredo completo e cucina sono alternativi. Se si usa un aumento
              per l’arredo si ricalcola il punteggio della cucina, che può
              modificare anche la fascia.
            </p>
            <Source file="All11">Controlla l’elenco minimo degli arredi</Source>
          </>
        )}
      </Card>
      {topics.map(([title, questions], i) => (
        <Card key={title} title={title}>
          {i === 4 && a.reviewBathrooms && !a.services && (
            <Note alert>
              Il vecchio conteggio dei bagni era incoerente. Indica il numero di
              servizi per conteggiare i punti.
            </Note>
          )}
          {i === 4 && (
            <Ask
              k="services"
              on={(v) =>
                patch({ answers: { ...a, services: v, reviewed: "" } })
              }
              label="Quanti servizi ci sono?"
              options={[
                ["0", "Nessun bagno completo"],
                ["1", "Un bagno completo"],
                ["2", "Un bagno completo e un secondo servizio"],
                ...Array.from({ length: 8 }, (_, j) => [
                  String(j + 3),
                  String(j + 3) + " servizi, di cui uno completo",
                ]),
              ]}
              help="Per contare dal secondo in poi servono almeno lavabo e WC. Il conteggio include automaticamente i servizi precedenti."
            />
          )}
          <Grid>
            {questions.map((q) => (
              <Feature key={q[0]} question={q} />
            ))}
          </Grid>
          {i === 6 && (
            <>
              {p.items.includes("21") && (
                <Input
                  k="effDate"
                  type="date"
                  label="Data dei lavori o della delibera energetica"
                  help="Vale il quinquennio precedente alla stipula."
                />
              )}
              {p.items.some((k) => ["21", "22", "23"].includes(k)) && (
                <Note>
                  Questi punti richiedono prove e la firma di entrambe le
                  associazioni. Puoi procurarle dopo la simulazione.
                </Note>
              )}
              <Input
                type="date"
                k="built"
                label="Quando è stato ultimato l’edificio?"
                help="Se non lo sai, lascia vuoto. Entro otto anni dalla stipula è possibile un aumento fino al 20%."
              />
              <Ask
                k="renovation"
                label="Hai ristrutturato la casa o le parti comuni?"
              />
              {a.renovation === "yes" && (
                <Grid>
                  <Input
                    type="date"
                    k="works"
                    label="Quando sono terminati i lavori?"
                  />
                  <Input
                    k="costC"
                    label="Quanto hai speso per i lavori?"
                    unit="€"
                    help="Servono spese superiori a 24 canoni base. Le controlliamo per ogni durata."
                  />
                </Grid>
              )}
            </>
          )}
        </Card>
      ))}
      <Card title="Risultato delle dotazioni">
        <Pair label="Punti ed elementi" bold>
          {fmt(s.P, 1)} · {s.N} elementi
        </Pair>
        <Pair label="Fascia qualitativa">
          {["", "Alta", "Media", "Base"][s.band]}
        </Pair>
        {s.j && (
          <State ok>
            Potenziale aumento del 10% con attestazione bilaterale e motivazione
            nel contratto.
          </State>
        )}
        {s.excluded["17"] && (
          <State>
            La cucina è già valorizzata nell’aumento per l’arredamento. Il punto
            non si aggiunge.
          </State>
        )}
        {s.points["17"] && (
          <State ok>
            La stima più favorevole conserva il punto cucina e rinuncia agli
            aumenti incompatibili.
          </State>
        )}
        {s.excluded["21"] && (
          <State>
            Verifica la data dell’intervento energetico per conteggiare il
            punto.
          </State>
        )}
        <p>
          Il risultato include le dotazioni indicate che possono richiedere
          documenti. Le risposte mancanti restano aperte.
        </p>
        <Check
          obj={{ reviewed: a.reviewed === "yes" }}
          k="reviewed"
          on={(v) => answer("reviewed", v ? "yes" : "")}
          label="Ho esaminato le dotazioni. Terrò da verificare quelle che non conosco."
        />
        <Source file="All01">Consulta le condizioni originali</Source>
        {advanced && (
          <>
            <Technical title="Punteggio per elemento">
              {Object.entries(s.points).map(([id, v]) => (
                <Pair key={id} label={id + " · " + elements[id][0]}>
                  {fmt(v, 1)}
                </Pair>
              ))}
              {Object.entries(s.excluded).map(([id, v]) => (
                <p key={id}>
                  {id} · {v}
                </p>
              ))}
            </Technical>
            <Rules ids="PUN ATT-02" />
          </>
        )}
      </Card>
    </Page>
  );
}
