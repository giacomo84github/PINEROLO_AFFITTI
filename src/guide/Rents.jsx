import React, { useState, useMemo } from "react";
import { TrendingUp } from "lucide-react";
import {
  Card,
  Page,
  Grid,
  Input,
  Check,
  Source,
  Rules,
  Alerts,
  Link,
  Table,
  Tabs,
  useApp,
  euro,
  pct,
  fmt,
} from "../ui.jsx";
import { K, energy, D, round, bonuses } from "../model.js";
import { annual } from "../finance.js";
import { draft } from "../report.js";
import { download } from "../export.js";
import {
  alternatives,
  eligibility,
  best,
  keyFor,
  normalize,
} from "./decisions.js";
import {
  Ask,
  Pair,
  Note,
  State,
  Disclaimer,
  Technical,
  MissingRent,
  signed,
  sqm,
} from "./Common.jsx";

const excluded = {
  b: "La classe energetica o la scelta motivata è più favorevole o già selezionata.",
  c: "Oltre 24 basi è possibile usare i lavori. Se la spesa limita troppo la base conviene rinunciare all’aumento.",
  d: "L’aumento per la classe è alternativo alla nuova costruzione.",
  h: "Si confrontano l’aumento per arredo, quello per cucina e il punto cucina. Solo una di queste tre voci entra nel calcolo.",
  i: "Non si somma all’arredo completo o al punto cucina.",
  e: "Può far perdere il punto cucina. Verifica il cumulo con l’arredo completo.",
  j: "Se mancano punti, elementi o prove richieste si perde l’aumento.",
};
const requirements = {
  b: "Ultimazione entro otto anni dalla firma. Prepara fine lavori o agibilità. Alternativa al bonus energetico positivo.",
  c: "Lavori negli ultimi dieci anni e spesa oltre 24 canoni base. Occorrono fatture, motivazione e due firme.",
  d: "Verifica l’APE o la classe finale documentata. L’aumento non si somma alla nuova costruzione. Per F, G, non classificato o APE assente la riduzione è obbligatoria.",
  e: "Arredi comprati entro cinque anni per almeno 5.000,00 €. Servono fatture, foto, motivazione e due firme. Verifica il cumulo con arredo completo e il punto cucina.",
  f: "Niente deposito, fideiussione o altra garanzia. Indicalo nel contratto. Fai confermare la lettura prudente con le associazioni.",
  g: "Inserisci nel contratto la clausola di recesso libero con preavviso di tre mesi.",
  h: "Inventario minimo firmato da entrambe le parti. Non si aggiungono cucina o punto cucina.",
  i: "Cucina completa con frigorifero e lavatrice. Alternativa ad arredo completo e punto cucina.",
  j: "Almeno 8 punti e 9 elementi dopo le esclusioni. Motivazione nel contratto e firma di entrambe le associazioni.",
};
function labelsOf(q) {
  return (
    Object.entries(q.vals || {})
      .filter(([, v]) => v)
      .map(([k, v]) => bonuses[k] + " " + (v > 0 ? "+" : "") + pct(v))
      .join(" · ") || "Nessuna variazione"
  );
}
function Adjustment({ row }) {
  const { safe } = useApp();
  if (!row.plan) return null;
  const q = row.q,
    enabled = eligibility(safe);
  return (
    <>
      <Pair label="Base mensile della combinazione">{euro(q.base)}</Pair>
      <Pair label="Variazione complessiva" bold>
        {pct(q.delta)}
      </Pair>
      {Object.entries(q.vals).map(([k, v]) => {
        const variable = ["b", "c", "e"].includes(k);
        const difference = round(D(q.base).times(v).div(100));
        if (!v && !enabled[k] && !(k === "j" && row.peak.s.j)) return null;
        return (
          <article className="adjustment" key={k}>
            <h3>
              {bonuses[k]} ·{" "}
              {v
                ? (variable ? "fino a " : "") + (v > 0 ? "+" : "") + pct(v)
                : "esclusa"}
            </h3>
            {!!v && (
              <Pair label="Mese / anno">
                {signed(difference)} / {signed(round(D(difference).times(12)))}
              </Pair>
            )}
            <p>{requirements[k]}</p>
            {k === "c" && (
              <p>
                Spesa da superare alla base mostrata{" "}
                {euro(round(D(q.base).mul(24)))}.
              </p>
            )}
            {!v && (
              <small>
                Non usata in questa combinazione.{" "}
                {excluded[k] ||
                  "Verifica le condizioni contrattuali e lo scenario selezionato."}
              </small>
            )}
          </article>
        );
      })}
      <small>
        Gli aumenti sulla stessa base si sommano. Arrotondiamo il totale una
        sola volta. Le differenze di scenario includono anche il cambio di
        fascia.
      </small>
    </>
  );
}

export function Terms() {
  const { p, safe, patch, answer, r, advanced } = useApp();
  const a = p.answers,
    conditions = eligibility(safe);
  return (
    <Page
      title="Condizioni contrattuali"
      sub="Puoi lasciare in sospeso le scelte su cui vuoi ancora riflettere."
    >
      <Card title="Quando inizia l’affitto?">
        <Grid>
          <Input k="sign" label="Data di stipula" type="date" />
          <Input
            k="start"
            label="Decorrenza"
            type="date"
            on={(start) =>
              patch({
                start,
                ...(start && +start.slice(0, 4) >= 2025
                  ? { year: +start.slice(0, 4) }
                  : {}),
              })
            }
          />
        </Grid>
        <p>
          Indica le date previste. Se mancano, per la stima usiamo oggi come
          data di firma e un intero anno di affitto. Le scadenze attendono le
          date effettive.
        </p>
      </Card>
      <Card title="Deposito e garanzie">
        <Grid>
          <Input
            k="deposit"
            label="Quante mensilità di deposito richiedi?"
            unit="mesi"
            max={3}
            help="Da 0 a 3. Scrivi 0 solo se rinunci al deposito."
          />
          <Ask k="bond" label="È prevista una fideiussione?" />
          <Ask k="other" label="Richiedi altre garanzie?" />
        </Grid>
        <State ok={conditions.f}>
          {conditions.f
            ? "Rinuncia esplicita a tutte le garanzie. Possibile +2,5%, da confermare."
            : +p.deposit || a.bond === "yes" || a.other === "yes"
              ? "Con queste garanzie non conteggiamo il 2,5%."
              : "Scelta incompleta. Nessun aumento per ora."}
        </State>
        {!!+p.deposit && (
          <p>
            Sul deposito maturano interessi legali annuali, salvo il caso
            previsto per i concordati con durata iniziale di almeno cinque anni.
          </p>
        )}
      </Card>
      <Card title="Recesso dell’inquilino">
        <Ask
          k="exit"
          label="Concedi il recesso libero con tre mesi di preavviso?"
        />
        <p>
          Con questa clausola l’inquilino può lasciare la casa senza gravi
          motivi. Puoi valutare un aumento del 2,5%, ma potresti dover cercare
          prima un nuovo inquilino. Resta il recesso per gravi motivi con sei
          mesi di preavviso.
        </p>
      </Card>
      <Card title="Riduzione del minimo">
        <Input
          k="reason"
          label="Ricorre una di queste condizioni?"
          options={[
            ["", "Nessuna"],
            "Edificio particolarmente degradato",
            "Parenti o affini entro il terzo grado",
            "Contratto predisposto da A.S.LO.",
          ]}
          on={(reason) => patch({ reason, reduction: reason ? 10 : 0 })}
        />
        <Pair
          label={
            p.reason ? "Riduzione potenziale fino al" : "Riduzione del minimo"
          }
        >
          {pct(p.reason ? 10 : 0)}
        </Pair>
        {!!p.reason && (
          <p>
            Il minimo può scendere se motivi il caso nel contratto e ottieni la
            conferma di entrambe le associazioni. Il massimo non cambia.
          </p>
        )}
      </Card>
      {advanced && (
        <Card title="Personalizza la simulazione">
          <Input
            type="text"
            k="note"
            obj={a}
            on={(v) => answer("note", v)}
            label="Motiva la scelta"
            help="Le modifiche si applicano solo dopo aver indicato il motivo. I campi vuoti usano il massimo calcolato."
          />
          {Object.keys({ ...bonuses, Min: "Riduzione minimo" }).map((k) => {
            if (k === "Min" ? !p.reason : k === "j" ? !r.s.j : !conditions[k])
              return null;
            const max =
              k === "d" ? energy(safe) : k === "Min" ? 10 : K.bonus[k];
            return "bce".includes(k) || k === "Min" || safe.opts.partial ? (
              <Input
                key={k}
                k={"pct" + k}
                obj={a}
                on={(v) => answer("pct" + k, v)}
                max={max}
                label={
                  (bonuses[k] || "Riduzione minimo") + " · da 0 a " + pct(max)
                }
                unit="%"
              />
            ) : (
              <Check
                key={k}
                k={k}
                obj={{ [k]: a["skip" + k] === "yes" }}
                on={(v) => answer("skip" + k, v ? "yes" : "")}
                label={"Rinuncia a " + bonuses[k].toLowerCase()}
              />
            );
          })}
          <Rules ids="MAG VAL-05 CON-03" />
          <Link to="fonti">Interpretazioni alternative</Link>
        </Card>
      )}
      {r.focus.peak ? (
        <Card title={"Effetto sul " + r.focus.q.type}>
          <Adjustment row={r.focus} />
          <Link to="canoni">Confronta le altre durate</Link>
        </Card>
      ) : (
        <MissingRent />
      )}
    </Page>
  );
}

function potentialNet(row) {
  const scenario = row.taxInput;
  return round(
    D(annual(scenario, row.q.type, row.peak.ceiling).net).minus(
      annual(scenario, row.q.type, row.q.rent).net,
    ),
  );
}
function Optimizer({ row }) {
  const { safe, p, answer } = useApp();
  const [show, open] = useState(false);
  const options = useMemo(
    () => (show ? alternatives(safe, row) : []),
    [show, safe, row],
  );
  return (
    <Card className="optimizer">
      <button
        className="primary"
        aria-expanded={show}
        onClick={() => open(!show)}
      >
        <TrendingUp size={19} />
        Come posso aumentare il canone?
      </button>
      {show && (
        <>
          <h3>Con le caratteristiche indicate</h3>
          <Pair label={"Massimo potenziale " + row.q.type} bold>
            {euro(row.peak.ceiling)}
          </Pair>
          <p>{labelsOf(row.peak.q)}</p>
          <details>
            <summary>Condizioni e documenti per il massimo</summary>
            <Adjustment row={{ ...row, plan: row.peak, q: row.peak.q }} />
          </details>
          {row.first && (
            <Pair label="Netto annuo aggiuntivo al massimo attuale">
              {signed(potentialNet(row))}
            </Pair>
          )}
          <p>
            Rispetto al canone scelto{" "}
            {signed(round(row.peak.ceiling - row.q.rent))} al mese. Sono stime
            da confermare con i documenti indicati nel dettaglio delle
            variazioni.
          </p>
          <h3>Quali condizioni vuoi conservare?</h3>
          {Object.entries({
            lockF: "Mantieni deposito e garanzie",
            lockG: "Mantieni le condizioni di recesso",
            lockHouse: "Non ipotizzare nuovi arredi o lavori",
          }).map(([k, label]) => (
            <Check
              key={k}
              k={k}
              label={label}
              obj={{ [k]: p.answers[k] === "yes" }}
              on={(v) => answer(k, v ? "yes" : "")}
            />
          ))}
          <h3>Ipotesi future, separate dalla pratica</h3>
          <p>
            Differenze rispetto al massimo attuale, a parità di spese e
            requisiti fiscali. Non sottraiamo i costi futuri non quantificati.
            Le alternative non si sommano.
          </p>
          {!options.length && (
            <p>
              Non emergono incrementi con gli interventi esaminati e le scelte
              bloccate.
            </p>
          )}
          {options.map((v, i) => (
            <article key={v.name}>
              <small>
                {v.group}
                {i === 0 ? " · Più favorevole tra le ipotesi esaminate" : ""}
              </small>
              <h3>{v.name}</h3>
              <Pair label="Massimo da verificare" bold>
                {euro(v.candidate.ceiling)}
              </Pair>
              <Pair label="Incremento al mese">{signed(v.delta)}</Pair>
              {v.net != null ? (
                <Pair label="Incremento netto annuo">{signed(v.net)}</Pair>
              ) : (
                <Link to="imposte">Completa i dati per l’incremento netto</Link>
              )}
              <p>
                {labelsOf(v.candidate.q)}. {v.docs}. {v.cost}.
              </p>
            </article>
          ))}
        </>
      )}
    </Card>
  );
}
function Plan({ row }) {
  const { p, safe, patch } = useApp(),
    t = row.q.type;
  const mode = "plan" + t;
  const [more, setMore] = useState(false);
  const plans = [
    ["", "Massimo compatibile", row.peak],
    ["proof", "Con i documenti indicati", row.actual],
    ["base", "Senza aumenti facoltativi", row.baseline],
  ];
  const seen = new Set(
    plans.filter((x) => x[2]).map((x) => keyFor(x[2].q.vals)),
  );
  for (const v of row.possible) {
    const id = keyFor(v.q.vals);
    if (seen.has(id)) continue;
    seen.add(id);
    plans.push([id, "Alternativa", v]);
  }
  const conflict = p.answers.furnishing === "conflict";
  return (
    <Card title="Combinazioni possibili">
      <p>
        Il massimo usa solo condizioni compatibili. Per le voci da documentare
        confronta la prima ipotesi con quella basata sulle prove già indicate.
      </p>
      {(conflict || !p.answers.furnishing) && (
        <Note alert={conflict}>
          {conflict
            ? "La vecchia pratica sommava cucina e arredo completo. Verifica quale descrizione corrisponde alla casa."
            : "Arredamento da definire. Queste due ipotesi sono alternative e non entrano nella stima finché non scegli."}
          {["full", "kitchen"].map((f) => {
            const alt = best(
              normalize(
                { ...p, answers: { ...p.answers, furnishing: f } },
                safe.advanced,
              ),
              t,
            );
            return (
              <Pair
                key={f}
                label={
                  f === "full"
                    ? "Se completamente arredata"
                    : "Se solo cucina attrezzata"
                }
              >
                {euro(alt?.ceiling)}
              </Pair>
            );
          })}
          <Link to="dotazioni">
            {conflict ? "Correggi l’arredamento" : "Indica l’arredamento"}
          </Link>
        </Note>
      )}
      {plans
        .filter((x, i) => x[2] && (i < 3 || more || p.answers[mode] === x[0]))
        .map(([id, title, c]) => (
          <article key={id}>
            <Pair label={title} bold>
              {euro(c.ceiling)}
            </Pair>
            <p>
              {labelsOf(c.q)}. {fmt(c.s.P, 1)} punti.{" "}
              {signed(round(c.ceiling - row.q.rent))} al mese rispetto alla
              scelta.
            </p>
            <button
              aria-pressed={(p.answers[mode] || "") === id}
              onClick={() =>
                patch({
                  answers: { ...p.answers, [mode]: id },
                  offers: { ...p.offers, [t]: "" },
                  values: { ...p.values, [t]: "" },
                })
              }
            >
              {(p.answers[mode] || "") === id
                ? "Scenario selezionato"
                : "Usa questo scenario"}
            </button>
          </article>
        ))}
      {plans.length > 3 && (
        <button aria-expanded={more} onClick={() => setMore(!more)}>
          {more
            ? "Riduci le alternative"
            : "Mostra le altre combinazioni compatibili"}
        </button>
      )}
      {row.lostChoice && (
        <Note alert>
          La combinazione precedente non è più disponibile. Ora mostriamo il
          massimo compatibile con le risposte aggiornate.
        </Note>
      )}
    </Card>
  );
}
function Proposal({ row }) {
  const { p, patch, advanced } = useApp();
  const t = row.q.type;
  const [action, choose] = useState(row.checking ? "verify" : "");
  const set = (v) =>
    patch({
      offers: { ...p.offers, [t]: v },
      values: { ...p.values, [t]: "" },
    });
  const max = () => {
    set("");
    choose("");
  };
  return (
    <Card title={"Scegli il canone " + t}>
      <Pair label="Minimo dello scenario">{euro(row.min)}</Pair>
      <Pair label="Massimo dello scenario">{euro(row.max)}</Pair>
      <Pair label="Canone scelto" bold>
        {euro(row.q.rent)}
      </Pair>
      <Pair label="Margine fino al massimo">
        {euro(round(row.max - row.q.rent))}
      </Pair>
      <div className="row actions">
        <button className="primary" onClick={max}>
          Usa il massimo calcolato
        </button>
        <button aria-pressed={action === "pick"} onClick={() => choose("pick")}>
          Scegli un importo nell’intervallo
        </button>
        <button
          aria-pressed={action === "verify"}
          onClick={() => choose("verify")}
        >
          Verifica un canone proposto
        </button>
      </div>
      {(action || row.checking) && (
        <Input
          obj={p.offers}
          k={t}
          label={
            action === "pick" ? "Importo mensile scelto" : "Canone proposto"
          }
          unit="€"
          on={set}
        />
      )}
      {row.rejected ? (
        <Note alert>
          {row.excess > 0 ? (
            <>
              <b>Eccedenza di {euro(row.excess)} al mese</b> ·{" "}
              {euro(round(D(row.excess).times(12)))} all’anno rispetto al
              massimo condizionato di {euro(row.max)}.
            </>
          ) : +row.offer < row.min ? (
            "La proposta è inferiore al minimo."
          ) : (
            "L’importo non corrisponde a una combinazione compatibile."
          )}
          <p>
            Il confronto usa il massimo dello scenario. La proposta resta
            esclusa.
          </p>
          <button onClick={max}>Sostituisci con {euro(row.max)}</button>
        </Note>
      ) : row.checking && !row.invalid ? (
        <Note>
          La proposta rientra nell’intervallo dello scenario. Da confermare
          prima della stipula.
        </Note>
      ) : null}
      {row.invalid && (
        <Note alert>
          Il valore non rispetta la fascia o la spesa richiesta per i lavori.
          Per il confronto usiamo il massimo compatibile.
          <button onClick={max}>Ripristina il massimo</button>
        </Note>
      )}
      {advanced && (
        <Technical title="Valore al metro quadrato e controlli">
          {row.q.vals.b > 0 && row.q.vals.d < 0 && (
            <p>
              Q-18 · La penalità energetica resta applicata. La lettura
              alternativa, da confermare e non selezionabile, aggiungerebbe{" "}
              {euro(round(D(row.q.base).times(-row.q.vals.d).div(100)))} al
              mese.
            </p>
          )}
          <Input
            obj={p.values}
            k={t}
            label="Valore scelto"
            unit="€/m²"
            on={(v) =>
              patch({
                values: { ...p.values, [t]: v },
                offers: { ...p.offers, [t]: "" },
              })
            }
          />
          <Pair label="Valore implicito">{euro(row.q.implicit)}/m²</Pair>
          <Alerts codes={[...row.q.errors, ...row.q.warnings]} />
          <Rules ids="VAL MAG-00 ATT" />
        </Technical>
      )}
    </Card>
  );
}
function Matrix() {
  const [all, set] = useState(null),
    [error, say] = useState(""),
    [filter, change] = useState(""),
    [page, go] = useState(0);
  const path = "DOCUMENTAZIONE/MATRICE_COMBINAZIONI.tsv";
  async function load() {
    try {
      say("Apertura…");
      const { androidDocument } = await import("../documents.js");
      const data = new TextDecoder().decode(await androidDocument(path, say));
      const rows = data
        .trim()
        .split("\n")
        .slice(1, -1)
        .map((l) => l.split("\t"));
      if (
        rows.length !== 12288 ||
        rows.filter((v) => v[16] === "SI").length !== 6144
      )
        throw Error();
      set({ rows, data });
      say("");
    } catch {
      say(
        "Matrice non disponibile. Torna online o scarica il documento dalla sezione Regole e fonti.",
      );
    }
  }
  const rows = all?.rows.filter((v) =>
    v.join(" ").toLowerCase().includes(filter.toLowerCase()),
  );
  return (
    <Card title="Matrice delle combinazioni">
      <p>
        12.288 casi teorici per i concordati, 6.144 strutturalmente compatibili.
        La matrice originale include anche il 4+4. Non certifica la singola
        pratica.
      </p>
      {!all && <button onClick={load}>Consulta tutte le combinazioni</button>}
      {error && <p role="status">{error}</p>}
      {all && (
        <>
          <Input
            k="filter"
            label="Cerca durata, codice o condizione"
            type="search"
            obj={{ filter }}
            on={(v) => {
              change(v);
              go(0);
            }}
          />
          <div className="row">
            <button
              onClick={() =>
                download(
                  "combinazioni.tsv",
                  all.data,
                  "text/tab-separated-values",
                )
              }
            >
              Esporta matrice completa
            </button>
            <button disabled={!page} onClick={() => go(page - 1)}>
              Precedenti
            </button>
            <button
              disabled={20 * (page + 1) >= rows.length}
              onClick={() => go(page + 1)}
            >
              Successive
            </button>
          </div>
          <p>
            {rows.length} risultati · pagina {page + 1}
          </p>
          {rows.slice(page * 20, page * 20 + 20).map((v) => (
            <article key={v[0]}>
              <b>
                {v[0]} · {v[1]} · fascia {v[4]} · {v[6]}
              </b>
              <p>
                {["b", "d", "c", "e", "f", "g"]
                  .map((k, i) => bonuses[k] + " " + v[i + 7] + "%")
                  .join(" · ")}{" "}
                · arredo {v[13]} · dotazioni {v[15]}%
              </p>
              <strong>
                {v[16] === "SI"
                  ? "Compatibile in astratto · variazione massima " +
                    v[21] +
                    "%"
                  : "Esclusa · " + v[17]}
              </strong>
            </article>
          ))}
        </>
      )}
    </Card>
  );
}
export function Rents() {
  const { r, p, safe, advanced } = useApp();
  const row = r.current;
  const details = draft({ ...safe, start: p.start, sign: p.sign }, r);
  return (
    <Page
      title="Canoni"
      sub="Importi mensili. Il massimo è uno scenario da verificare prima della firma."
    >
      {!r.focus.peak ? (
        <MissingRent />
      ) : (
        <>
          <div className="contractCards">
            {r.rows
              .slice(0, 4)
              .filter((x) => x.peak)
              .map((x) => (
                <Card
                  key={x.q.type}
                  title={x.q.type + " anni"}
                  className={p.type === x.q.type ? "chosen" : ""}
                >
                  <Pair label="Minimo">{euro(x.min)}</Pair>
                  <Pair label="Massimo potenziale" bold>
                    {euro(x.max)}
                  </Pair>
                  <Pair label="Canone scelto">{euro(x.q.rent)}</Pair>
                  <Pair label="Con le prove indicate">
                    {euro(x.actual?.ceiling)}
                  </Pair>
                  <details>
                    <summary>Come si calcola il {x.q.type}?</summary>
                    <p>
                      {fmt(x.plan.s.P, 1)} punti · fascia{" "}
                      {["", "alta", "media", "base"][x.plan.s.band]}. Da{" "}
                      {euro(x.q.low)} a {euro(x.q.top)} per m². Superficie
                      finale {sqm(r.a.mq)}.
                    </p>
                    <Adjustment row={x} />
                  </details>
                </Card>
              ))}
          </div>
          <Disclaimer />
          <small>
            «Con le prove indicate» esclude i punti e gli aumenti per cui
            mancano le attestazioni richieste. È comunque un calcolo
            preliminare. Il minimo e il massimo possono corrispondere a
            combinazioni diverse.
          </small>
          {!p.answers.reviewed && (
            <details className="card">
              <summary>Quanto cambia se la fascia è diversa?</summary>
              <p>
                Solo ipotesi per {r.focus.q.type}, senza attribuire
                caratteristiche o il premio per dotazioni superiori.
              </p>
              {[3, 2, 1].map((n) => (
                <Pair
                  key={n}
                  label={
                    [
                      "",
                      "Alta · almeno 6 punti",
                      "Media · da 4,5 a 5,5",
                      "Base · fino a 4",
                    ][n]
                  }
                >
                  {euro(best(safe, r.focus.q.type, { band: n })?.ceiling)}
                </Pair>
              ))}
              <Link to="dotazioni">Verifica il punteggio</Link>
            </details>
          )}
        </>
      )}
      <Card title="Canone libero">
        <Input
          k="free"
          label="4+4 · importo mensile ipotizzato"
          unit="€"
          help="Scegli l’affitto da confrontare. Nel 4+4 non ci sono le fasce dell’accordo."
        />
      </Card>
      <Tabs />
      {row.peak && (
        <>
          <Proposal key={p.type} row={row} />
          <Optimizer row={row} />
          <Plan key={"plan-" + p.type} row={row} />
          {advanced && details.length > 0 && (
            <Card
              title="Bozza di attestazione"
              aside={<Source file="All08">Modello</Source>}
            >
              <Table head={["Campo", "Bozza da verificare"]} rows={details} />
            </Card>
          )}
        </>
      )}
      {advanced && (
        <>
          <Alerts codes={row.q.errors} />
          <Matrix />
        </>
      )}
    </Page>
  );
}
