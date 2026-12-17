import React, { useState, useMemo } from "react";
import { TrendingUp } from "lucide-react";
import {
  Card,
  Page,
  Grid,
  Input,
  Source,
  Tabs,
  useApp,
  euro,
  pct,
  fmt,
} from "../ui.jsx";
import { D, round, bonuses } from "../model.js";
import { pendingEquipment } from "./equipment.js";
import {
  alternatives,
  eligibility,
  best,
  clauseImpact,
  bilateralPlan,
  normalize,
} from "./decisions.js";
import {
  Ask,
  Pair,
  Note,
  State,
  Disclaimer,
  MissingRent,
  signed,
  sqm,
} from "./Common.jsx";

const excluded = {
  b: "La classe energetica è più favorevole per questo canone.",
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
  const { p, safe, patch, r } = useApp();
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
        <p>
          La rinuncia a tutte le garanzie può valere{" "}
          <b>un solo aumento complessivo del 2,5%</b>. Occorre rinunciare sia al
          deposito sia a fideiussione e altre garanzie.
        </p>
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
          motivi. Puoi valutare un ulteriore 2,5%, ma potresti dover cercare
          prima un nuovo inquilino. Resta il recesso per gravi motivi con sei
          mesi di preavviso.
        </p>
      </Card>
      <Card className="clauseEffect" title="Quanto valgono queste clausole?">
        <div aria-live="polite">
          <Pair label="Aumento contrattuale totale" bold>
            {pct((conditions.f ? 2.5 : 0) + (conditions.g ? 2.5 : 0))}
          </Pair>
          {r.focus.peak ? (
            <>
              <small>
                Aumento del massimo mensile e annuale per ciascun concordato.
              </small>
              {r.rows.slice(0, 4).map((row) => {
                const delta = clauseImpact(row);
                return (
                  delta && (
                    <Pair label={row.q.type} key={row.q.type}>
                      {signed(delta.month)} / {signed(delta.year)}
                    </Pair>
                  )
                );
              })}
            </>
          ) : (
            <MissingRent />
          )}
        </div>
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
          {pct(p.reason && bilateralPlan(p) ? 10 : 0)}
        </Pair>
        {!!p.reason && (
          <p>
            Il minimo può scendere se motivi il caso nel contratto e ottieni la
            conferma di entrambe le associazioni. Il massimo non cambia.
          </p>
        )}
      </Card>
    </Page>
  );
}

function Optimizer({ row }) {
  const { safe } = useApp();
  const [show, open] = useState(false);
  const options = useMemo(
    () => (show ? alternatives(safe, row) : []),
    [show, safe, row],
  );
  const remaining = round(D(row.max).minus(row.q.rent));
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
          {remaining > 0 && (
            <p>
              Con le condizioni attuali puoi salire di {euro(remaining)} al mese
              fino a {euro(row.max)}, previa verifica.
            </p>
          )}
          {!options.length && !remaining && (
            <p>
              Hai raggiunto il massimo potenziale con le caratteristiche
              attuali.
            </p>
          )}
          {!!options.length && (
            <>
              <h3>Ipotesi future per il {row.q.type}</h3>
              <p>
                Incrementi rispetto al massimo attuale di {euro(row.max)}. Le
                ipotesi non si sommano e non modificano la pratica. Le spese
                future restano da valutare.
              </p>
              {!row.first && (
                <small>
                  Completa i dati fiscali nel passo successivo per conoscere
                  anche l’incremento netto.
                </small>
              )}
            </>
          )}
          {options.map((v, i) => (
            <article key={v.name}>
              <small>
                {v.group}
                {i === 0 ? " · Maggior canone fra le ipotesi" : ""}
              </small>
              <h3>{v.name}</h3>
              <Pair label="Incremento al mese" bold>
                {signed(v.delta)}
              </Pair>
              <Pair label="Massimo da verificare">
                {euro(v.candidate.ceiling)}
              </Pair>
              {v.net != null && (
                <Pair label="Incremento netto annuo">{signed(v.net)}</Pair>
              )}
              <p>
                {v.docs}. {v.cost}.
              </p>
              {v.equivalent && (
                <details>
                  <summary>Altre possibilità con lo stesso aumento</summary>
                  {v.equivalent.map((x) => (
                    <p key={x.name}>
                      <b>{x.name}.</b> {x.docs}. {x.cost}.
                    </p>
                  ))}
                </details>
              )}
            </article>
          ))}
        </>
      )}
    </Card>
  );
}
function Conditions({ row }) {
  const { p } = useApp();
  const conflict = p.answers.furnishing === "conflict";
  const alt = row.actual;
  const different = alt && alt.ceiling < row.max;
  const bil = row.bilateral;
  const needsBoth = bil && bil.ceiling > row.max;
  const options =
    conflict || !p.answers.furnishing
      ? [
          ["full", "Arredo completo"],
          ["kitchen", "Solo cucina attrezzata"],
        ]
          .map(([f, label]) => ({
            label,
            price: best(
              normalize({ ...p, answers: { ...p.answers, furnishing: f } }),
              row.q.type,
            )?.ceiling,
          }))
          .filter((x) => x.price > row.max)
      : [];
  return (
    <Card title="Combinazioni possibili">
      <h3>Massimo compatibile · {euro(row.max)}</h3>
      <p>{labelsOf(row.peak.q)}.</p>
      {(different || needsBoth) && (
        <Note>
          {different && (
            <>
              Con i dati già documentati la stima arriva a{" "}
              <b>{euro(alt.ceiling)}</b>. {labelsOf(alt.q)}. Per raggiungere il
              massimo verifica le prove e le firme indicate nel calcolo.
            </>
          )}
          {needsBoth && (
            <>
              Con entrambe le firme il massimo potrebbe salire a{" "}
              <b>{euro(bil.ceiling)}</b> (
              {signed(round(D(bil.ceiling).minus(row.max)))} al mese). I
              requisiti che dipendono da due firme restano esclusi dal calcolo
              scelto.
            </>
          )}
        </Note>
      )}
      {(options.length > 0 || conflict) && (
        <Note alert={conflict}>
          {conflict
            ? "La vecchia pratica sommava cucina e arredo completo. Verifica la dotazione reale."
            : "Arredamento da definire. Queste alternative non entrano nella stima finché non scegli."}
          {options.map(({ label, price }) => (
            <Pair key={label} label={label}>
              {euro(price)} ({signed(round(D(price).minus(row.max)))})
            </Pair>
          ))}
        </Note>
      )}
    </Card>
  );
}
function Proposal({ row }) {
  const { p, patch } = useApp(),
    t = row.q.type;
  const set = (v) => patch({ offers: { ...p.offers, [t]: v } });
  const error = row.rejected || row.invalid;
  return (
    <Card title={"Scegli il canone " + t}>
      <Pair label="Intervallo mensile">
        {euro(row.min)} – {euro(row.max)}
      </Pair>
      <Input
        obj={p.offers}
        k={t}
        label="Importo mensile scelto o proposto"
        unit="€"
        placeholder={fmt(row.max)}
        on={set}
        help="Lascia vuoto per usare il massimo. Ogni importo inserito viene verificato subito."
      />
      <div aria-live="polite">
        {error ? (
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
            <p>La proposta è esclusa. Per il confronto usiamo il massimo.</p>
          </Note>
        ) : (
          row.checking && (
            <p>
              La proposta rientra nell’intervallo. Verifica le condizioni prima
              della stipula.
            </p>
          )
        )}
        <Pair label="Canone scelto" bold>
          {euro(row.q.rent)}
        </Pair>
        <Pair label="Margine fino al massimo">
          {euro(round(D(row.max).minus(row.q.rent)))}
        </Pair>
      </div>
      {row.checking && (
        <button className="primary" onClick={() => set("")}>
          {error
            ? "Sostituisci con " + euro(row.max)
            : "Usa il massimo calcolato"}
        </button>
      )}
    </Card>
  );
}
export function Rents() {
  const { r, p, safe } = useApp();
  const row = r.current;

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
                  {x.actual && x.actual.ceiling < x.max && (
                    <Pair label="Con le prove indicate">
                      {euro(x.actual.ceiling)}
                    </Pair>
                  )}
                  {x.bilateral?.ceiling > x.max && (
                    <Pair label="Con due firme, da verificare">
                      {euro(x.bilateral.ceiling)}
                    </Pair>
                  )}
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
          {r.rows.some((x) => x.actual && x.actual.ceiling < x.max) && (
            <small>
              «Con le prove indicate» esclude i punti e gli aumenti per cui
              mancano le attestazioni richieste. È comunque un calcolo
              preliminare. Il minimo e il massimo possono corrispondere a
              combinazioni diverse.
            </small>
          )}
          {pendingEquipment(p).length > 0 && (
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
          <Conditions row={row} />
          <Optimizer row={row} />
        </>
      )}
    </Page>
  );
}
