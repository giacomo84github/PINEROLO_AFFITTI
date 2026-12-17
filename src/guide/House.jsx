import React, { useEffect, useRef, useState } from "react";
import { MapPin, Search } from "lucide-react";
import {
  Page,
  Card,
  Input,
  Check,
  Grid,
  Stats,
  Source,
  fmt,
  pct,
  useApp,
} from "../ui.jsx";
import { K, labels, elements, energy, score, certItems } from "../model.js";
import { Zone } from "../Property.jsx";
import { lookup, searchOnline } from "./address.js";
import {
  questionsFor,
  featureValue,
  canonical,
  furnitureAnswer,
  pendingEquipment,
} from "./equipment.js";
import { Ask, Pair, Note, State, yn, sqm } from "./Common.jsx";

// Le pratiche esistenti memorizzano le eccezioni. Manteniamo il loro
// significato invertendo solo la risposta presentata nella domanda positiva.
function ScopeQuestion({ flag, label, help, warning }) {
  const { p, patch } = useApp();
  return (
    <>
      <Input
        k={flag}
        label={label}
        help={help}
        options={yn}
        obj={{ [flag]: p[flag] ? "no" : "yes" }}
        on={(value) => patch({ [flag]: value === "no" })}
      />
      {p[flag] && (
        <div className="note caution" role="alert">
          {warning}
        </div>
      )}
    </>
  );
}

export function Address() {
  const { p, patch } = useApp();
  const [scopeOpen] = useState(
    p.company || p.excluded || p.tenantCompany || p.category === "A/10",
  );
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
        <details open={scopeOpen || undefined}>
          <summary>Verifica l’ambito della locazione</summary>
          <ScopeQuestion
            flag="company"
            label="Affitti come proprietario privato?"
            help="Scegli No per imprese, enti, grandi proprietà o se affitti nell’esercizio della tua professione."
            warning="La simulazione è riservata ai proprietari privati. Potresti perdere la cedolare secca al 10% e le agevolazioni IMU. Verifica il tuo caso con un’associazione."
          />
          <ScopeQuestion
            flag="excluded"
            label="Affitti l’intera abitazione a Pinerolo con un contratto concordato o un 4+4?"
            help="Scegli No per affitti parziali, brevi, transitori, per studenti, turistici, sublocazioni o altri usi."
            warning="Questo contratto è fuori dall’ambito della simulazione. La cedolare secca al 10% e le agevolazioni IMU potrebbero non spettarti. Fai verificare il tipo di locazione."
          />
          <ScopeQuestion
            flag="tenantCompany"
            label="L’inquilino affitta la casa come privato per uso abitativo?"
            help="Scegli No se l’inquilino stipula il contratto per la sua attività professionale o d’impresa."
            warning="Con un inquilino che agisce per la propria attività, l’accesso alla cedolare secca è controverso. Potresti perdere la cedolare secca al 10% e le agevolazioni IMU. Gli importi sono ipotetici, verifica i requisiti prima di firmare."
          />
          <Input
            k="category"
            label="Categoria catastale"
            options={Array.from({ length: 11 }, (_, i) => "A/" + (i + 1))}
          />
          {p.category === "A/10" && (
            <div className="note caution" role="alert">
              La categoria A/10 riguarda uffici e studi. Questa simulazione
              abitativa non si applica. Verifica la categoria e le agevolazioni
              fiscali.
            </div>
          )}
        </details>
      </Card>
      <Zone />
    </Page>
  );
}

const zeroNotes = {
  Pc: "L’accordo assegna l’80% al box. Un posto coperto non chiuso resta escluso nella lettura prudente.",
  Ve: "La veranda non ha un coefficiente autonomo nell’accordo.",
  altro: "L’accordo non prevede un coefficiente specifico per questi spazi.",
};
const names = {
  ...labels,
  A: "Abitazione, esclusi muri e pertinenze",
  Mh: "Mansarda alta almeno 1,60 m",
  Ml: "Mansarda sotto 1,60 m",
};
export function Areas() {
  const { p, r } = useApp(),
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
        <p>
          Se una verifica rileva una differenza rispetto ai metri quadrati
          indicati nel contratto, il canone resta invariato entro il{" "}
          <b>2% fino a 67 m²</b> e il <b>4% oltre 67 m²</b>. Questa tolleranza
          non aggiunge metri al calcolo.
        </p>
      </Card>
      {side.some((k) => +p[k]) && (
        <Card title="Quanto incide ogni spazio?">
          {side
            .filter((k) => +p[k])
            .map((k) => (
              <article key={k}>
                <h3>{names[k]}</h3>
                <Pair label="Reale × coefficiente">
                  {sqm(p[k])} × {fmt(a.k[k], 2)}
                </Pair>
                <Pair label="Contributo convenzionale">{sqm(a.parts[k])}</Pair>
                {!a.k[k] && <p>{zeroNotes[k]}</p>}
              </article>
            ))}
        </Card>
      )}
    </Page>
  );
}
function Feature({ question: [key, label, choices] }) {
  const { p, patch, r } = useApp();
  const ids =
    key === "parking"
      ? ["1a", "1b"]
      : key === "green"
        ? ["7a", "7b"]
        : choices
          ? choices.map(([k]) => canonical(k))
          : [key];
  const picked = ids.find((k) => p.items.includes(k));
  const slot = "feature" + key;
  const current = featureValue(p, [key, label, choices]);
  const help =
    picked && r.s.points[picked]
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
        ["no", choices?.length > 1 ? "Nessuno di questi" : "No"],
      ]}
      on={(v) => {
        const items = p.items.filter((id) => !ids.includes(id));
        if (v && v !== "no") items.push(choices ? canonical(v) : key);
        patch({ items, answers: { ...p.answers, [slot]: v } });
      }}
    />
  );
}
export function Equipment() {
  const { p, patch, r, safe } = useApp();
  const topics = questionsFor(p),
    pending = pendingEquipment(p);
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
          on={(v) => patch({ answers: { ...a, furnishing: v } })}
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
            <Ask
              k="furnitureProof"
              label="Hai acquistato arredi per almeno 5.000 € negli ultimi 5 anni, con spesa documentabile?"
              empty="Da verificare"
              value={furnitureAnswer(p)}
            />
            <p>
              {furnitureAnswer(p) === "yes"
                ? "Acquisto documentabile. Possibile aumento fino al 5% con fatture, foto, motivazione e due firme."
                : "Per l’acquisto documentabile è possibile un aumento fino al 5%. Finché il requisito non è confermato lo escludiamo."}{" "}
              L’arredo completo vale a parte il 10%. Verifica il cumulo con le
              associazioni. Arredo completo e sola cucina sono alternativi e
              possono escludere il punto cucina.
            </p>
            {a.purchase === "yes" &&
              a.furnitureProof === undefined &&
              !furnitureAnswer(p) && (
                <Note>
                  La vecchia pratica conserva i dati di acquisto. Verifica che
                  la spesa sia documentabile.
                </Note>
              )}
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
              on={(v) => patch({ answers: { ...a, services: v } })}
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
      <Card title="Verifiche sulle dotazioni">
        {pending.length ? (
          <details>
            <summary>Da verificare · {pending.length}</summary>
            <ul>
              {pending.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </details>
        ) : (
          <State ok>Hai indicato tutte le dotazioni applicabili.</State>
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
        <Source file="All01">Consulta le condizioni originali</Source>
      </Card>
    </Page>
  );
}
