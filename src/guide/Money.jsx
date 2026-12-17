import React from "react";
import {
  HousePlus,
  MapPin,
  Wallet,
  Calculator,
  ArrowRight,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import {
  Card,
  Page,
  Grid,
  Input,
  Link,
  Tabs,
  useApp,
  euro,
  pct,
  fmt,
  areaName,
} from "../ui.jsx";
import { K, D, round, example } from "../model.js";
import {
  expenses,
  expenseFrequency,
  ownerCosts,
  imu,
  rates,
} from "../finance.js";
import { vacancyNote } from "../report.js";
import { free, certificateMode } from "./decisions.js";
import {
  Ask,
  Pair,
  Note,
  State,
  MissingRent,
  NeedMoney,
  missing,
  steps,
  sqm,
} from "./Common.jsx";

import { PropertyDetails } from "../Property.jsx";

export function Overview() {
  const { p, r, reset, dirty } = useApp();
  const data = missing(p, r);
  const started =
    dirty ||
    p.address ||
    p.zone ||
    r.a.home ||
    p.free ||
    p.rent ||
    p.answers.legacy;
  const usable = r.rows.filter(
    (row) => row.peak || (row.q.type === free && !row.q.errors.length),
  );
  const focus = usable.includes(r.current) ? r.current : usable[0];
  const next = data[0] || ["confronto", "Confronta i contratti"];
  return (
    <>
      <div className="heading">
        <h1>Panoramica</h1>
        {!!started && (
          <button onClick={() => reset()}>
            <HousePlus size={18} />
            Nuova pratica
          </button>
        )}
      </div>
      <section
        className={"hero guideHero" + (started ? " activePractice" : "")}
      >
        <div>
          <span className="eyebrow">
            <MapPin size={16} />
            Pinerolo · Affitti
          </span>
          <h2>
            {started ? p.address || p.name : "Quanto ti resta dall’affitto?"}
          </h2>
          <p>
            {started
              ? (p.zone ? areaName[p.zone] : "Zona da confermare") +
                (r.a.home ? " · " + sqm(r.a.home) + " calpestabili" : "")
              : "Parti dalla tua casa. Confronta quattro canoni concordati con l’affitto libero, al netto di tasse e spese."}
          </p>
          {!!started && (
            <p className="progressLabel">
              {12 - data.length} di 12 verifiche di base ·{" "}
              {data.length ? "Prossimo passo" : "Dati di base completi"}
            </p>
          )}
          {!started ? (
            <button className="btn primary" onClick={() => reset()}>
              Nuova pratica
              <ArrowRight size={17} />
            </button>
          ) : (
            <Link to={next[0]} primary>
              {next[1]}
            </Link>
          )}
        </div>
      </section>
      {!!started && p.answers.legacy && (
        <Note>
          Pratica importata. Il calcolo ora usa i fatti indicati. Verifica le
          risposte lasciate aperte nella versione precedente.
          {p.answers.oldEnergy &&
            !p.ape &&
            " La vecchia voce predefinita «Assente» richiede conferma."}
          {p.answers.reviewBathrooms &&
            !p.answers.services &&
            " Verifica il numero di servizi. Nel file mancano i requisiti per contare i bagni aggiuntivi."}
          {p.answers.legacyRates && (
            <p>Voci precedenti da confrontare · {p.answers.legacyRates}.</p>
          )}
        </Note>
      )}
      {!!focus && (
        <>
          <Card title={"La tua stima · " + focus.q.type} className="summary">
            <div className="totals">
              <div className="kpi">
                <small>Canone mensile</small>
                <strong>{euro(focus.q.rent)}</strong>
              </div>
              {focus.first && (
                <>
                  <div className="kpi">
                    <small>Netto mensile equivalente</small>
                    <strong>{euro(round(focus.first.net / 12))}</strong>
                  </div>
                  <div className="kpi">
                    <small>Netto {p.year}</small>
                    <strong>{euro(focus.first.net)}</strong>
                  </div>
                </>
              )}
            </div>
            {!data.length && <NeedMoney row={focus} />}
            <small>
              {focus.q.type === free
                ? "Ipotesi di cedolare secca al 21%."
                : r.fiscalNote}
            </small>
          </Card>
          <Card title="Canoni mensili">
            {usable.map((x) => (
              <Pair key={x.q.type} label={x.q.type + " anni"}>
                {x.peak ? euro(x.min) + " – " + euro(x.max) : euro(x.q.rent)}
              </Pair>
            ))}
          </Card>
        </>
      )}
      {!started && (
        <Card title="Bastano pochi dati per iniziare">
          <p>
            Per una prima stima servono la zona e i metri calpestabili. Potrai
            aggiungere la rendita catastale quando vorrai conoscere il netto.
          </p>
          {[
            [
              Calculator,
              "Calcola il canone",
              "Zona, superfici e caratteristiche",
            ],
            [
              Wallet,
              "Scopri il guadagno",
              "Cedolare, IMU e confronto su più anni",
            ],
            [
              CheckCircle2,
              "Prepara il contratto",
              "Documenti, uffici e scadenze",
            ],
          ].map(([Icon, label, sub]) => (
            <div key={label} className="introRow">
              <i>
                <Icon size={20} />
              </i>
              <div>
                <b>{label}</b>
                <small>{sub}</small>
              </div>
            </div>
          ))}
          <div className="row">
            <button onClick={() => reset(example)}>Apri esempio</button>
          </div>
        </Card>
      )}
      {started && (
        <Card title="Il tuo percorso">
          <div className="meter">
            <i style={{ width: (100 * (12 - data.length)) / 12 + "%" }} />
          </div>
          {steps.map(([k, title], i) => {
            const target = k === next[0];
            const Tag = target ? "div" : "a";
            return (
              <Tag
                key={k}
                className="stepLink"
                href={target ? undefined : "#" + k}
              >
                <b>{i + 1}</b>
                <span>
                  {title}
                  {data
                    .filter(([key]) => key === k)
                    .map(([, label]) => (
                      <small key={label}>{label}</small>
                    ))}
                </span>
                {!target && <ChevronRight size={16} />}
              </Tag>
            );
          })}
        </Card>
      )}
    </>
  );
}
const certLabels = {
  planned: "Bilaterale prevista alla stipula",
  two: "Bilaterale già ottenuta",
  one: "Una sola associazione firmataria",
  none: "Nessuna attestazione prevista",
};
function Attestation() {
  const { p, patch, r } = useApp();
  const mode = certificateMode(p),
    row = r.current;
  const no = mode === "none",
    single = mode === "one";
  return (
    <>
      <Input
        k="cert"
        label="Attestazione di congruità"
        obj={{ cert: mode }}
        options={Object.entries(certLabels)}
        on={(value) =>
          patch({
            cert: ["two", "one"].includes(value) ? value : "none",
            answers: { ...p.answers, attestation: value },
          })
        }
      />
      <div aria-live="polite" className="certEffect">
        {mode === "planned" && (
          <p>
            Prevedi la firma di un’associazione dei proprietari e una degli
            inquilini. Simuliamo la cedolare al 10% per il contratto conforme.
            L’attestazione resta da ottenere.
          </p>
        )}
        {mode === "two" && (
          <p>
            Hai indicato entrambe le firme. Verifica che il contratto e le prove
            delle maggiorazioni corrispondano all’attestazione.
          </p>
        )}
        {single && (
          <Note alert>
            Una firma può bastare per la cedolare al 10% e la riduzione IMU
            nazionale del 25%. Sono benefici da confermare per questo accordo.
            L’aliquota agevolata del Comune e le voci del canone che richiedono
            due firme sono escluse.
          </Note>
        )}
        {no && (
          <Note alert>
            Senza attestazione su un contratto non assistito usiamo il 21% come
            riferimento e l’IMU ordinaria. Sono escluse le voci del canone che
            richiedono due firme.
          </Note>
        )}
        {(single || no) && row.peak && (
          <>
            {row.bilateral?.ceiling > row.max && (
              <p>
                Il massimo del {p.type} scende da {euro(row.bilateral.ceiling)}{" "}
                a <b>{euro(row.max)}</b> al mese.{" "}
                {row.rejected &&
                  "L’importo proposto non rientra più nell’intervallo. Usiamo il nuovo massimo."}
              </p>
            )}
            {row.loss ? (
              <>
                <h3>Imposte in più rispetto a due firme</h3>
                <small>
                  A parità di canone ({euro(row.q.rent)} al mese), residenza e
                  dichiarazione IMU.
                </small>
                <Pair label="Cedolare annua">{euro(row.loss.ced)}</Pair>
                <Pair label="IMU annua">{euro(row.loss.imu)}</Pair>
                <Pair label="In più al mese / all’anno" bold>
                  {euro(row.loss.month)} / {euro(row.loss.year)}
                </Pair>
                {single && (
                  <>
                    {!row.loss.imu && (
                      <small>
                        L’aliquota comunale non sarebbe applicabile neanche con
                        due firme per i dati indicati.
                      </small>
                    )}
                    <p>
                      Se una firma non fosse riconosciuta per i benefici
                      nazionali, aggiungi altri{" "}
                      <b>{euro(row.risk.month)} al mese</b>, pari a{" "}
                      {euro(row.risk.year)} all’anno ({euro(row.risk.ced)} di
                      cedolare e {euro(row.risk.imu)} di IMU).
                    </p>
                  </>
                )}
              </>
            ) : (
              <p>
                Completa rendite e quota per quantificare la differenza di
                imposte.
              </p>
            )}
          </>
        )}
      </div>
    </>
  );
}
function Requirements() {
  const { p, patch } = useApp();
  const choice = (k, label) => (
    <Ask
      k={k}
      label={label}
      on={(v) => patch({ [k]: v === "yes", answers: { ...p.answers, [k]: v } })}
    />
  );
  return (
    <Card title="Requisiti fiscali">
      {choice(
        "waiver",
        "Hai rinunciato agli aumenti nel contratto o tramite raccomandata preventiva?",
      )}
      {p.answers.waiver === "no" ? (
        <Note alert>
          Per applicare la cedolare secca devi rinunciare agli aggiornamenti,
          incluso l’ISTAT. Regolarizza la rinuncia prima dell’opzione. Gli
          importi mostrati presuppongono che tu lo faccia.
        </Note>
      ) : (
        <small>
          La simulazione presuppone la cedolare secca e la rinuncia agli
          aggiornamenti, incluso l’ISTAT.
        </small>
      )}
      {p.type !== free && (
        <>
          <Attestation />
          {choice(
            "substitute",
            "Hai presentato al Comune la dichiarazione sostitutiva IMU con attestazione e contratto?",
          )}
          {choice(
            "resident",
            "La casa è la residenza o dimora abituale dell’inquilino?",
          )}
          {p.resident && (
            <Grid>
              <Input
                k="resFrom"
                label="Dal giorno (vuoto per inizio contratto)"
                type="date"
              />
              <Input
                k="resTo"
                label="Fino al giorno (vuoto per tutta la durata)"
                type="date"
              />
            </Grid>
          )}
          <small>
            Per l’aliquota comunale contano la situazione dell’inquilino e la
            dichiarazione. La residenza del proprietario non modifica la
            cedolare.
          </small>
          <Link to="documenti">Come ottenere l’attestazione</Link>
        </>
      )}
    </Card>
  );
}
function Costs() {
  const { p, safe, answer } = useApp();
  const amounts = ownerCosts(safe, p.type === free, +safe.year);
  return (
    <>
      <details className="card costs">
        <summary>Spese del proprietario · facoltative</summary>
        <p>
          Indica le spese dell’intero immobile. Il calcolo applica la tua quota
          del {pct(p.share)}. Le voci lasciate vuote valgono zero.
        </p>
        {!p.answers.periodcondo &&
          ["maintenance", "certificate", "energy", "service"].some(
            (k) => +p[k] > 0,
          ) && (
            <Note>
              La versione precedente chiedeva importi medi annuali. Verifica che
              le spese una tantum riportino il costo iniziale per intero.
            </Note>
          )}
        <h3>Spese ricorrenti</h3>
        {["condo", "insurance"].map((key) => {
          const period = expenseFrequency(p, key);
          const month = period === "month";
          return (
            <article key={key}>
              <Grid>
                <Input
                  k={key}
                  label={expenses[key][0]}
                  unit="€"
                  help={expenses[key][1]}
                />
                <Input
                  k="period"
                  obj={{ period }}
                  label={"Frequenza · " + expenses[key][0].toLowerCase()}
                  options={[
                    ["month", "Al mese"],
                    ["year", "All’anno"],
                  ]}
                  on={(v) => answer("period" + key, v)}
                />
              </Grid>
              <small>
                {euro(
                  month
                    ? round(D(p[key] || 0).times(12))
                    : round(D(p[key] || 0).div(12)),
                )}{" "}
                {month ? "all’anno" : "al mese"}
              </small>
            </article>
          );
        })}
        <h3>Spese una tantum</h3>
        <p>
          Si sottraggono una volta nell’anno di decorrenza (
          {safe.start.slice(0, 4)}), anche se confronti più anni.
        </p>
        <Grid>
          {Object.keys(expenses)
            .filter(
              (k) =>
                expenseFrequency(p, k) === "once" &&
                (k !== "certificate" ||
                  (p.type !== free && certificateMode(p) !== "none")),
            )
            .map((k) => (
              <Input
                key={k}
                k={k}
                unit="€"
                label={expenses[k][0]}
                help={expenses[k][1]}
              />
            ))}
        </Grid>
        <Pair label="Ricorrenti per la tua quota">
          {euro(amounts.recurring)}
        </Pair>
        <Pair label={"Una tantum nel " + safe.year}>{euro(amounts.once)}</Pair>
        <Pair label={"Totale spese nel " + safe.year} bold>
          {euro(amounts.total)}
        </Pair>
      </details>
      <details className="card">
        <summary>Valore della casa · facoltativo</summary>
        <Input
          k="price"
          unit="€"
          label="Valore dell’intero immobile"
          help="Serve solo a calcolare il rendimento percentuale. Non è una spesa e non riduce il guadagno."
        />
      </details>
    </>
  );
}
function TaxBreakdown() {
  const { p, r, safe } = useApp();
  const row = r.current,
    lib = p.type === free,
    a = row.first,
    table = rates(safe, +safe.year);
  const ordinary =
    +p.rent > 0 &&
    !p.extras.some((e) => !+e.rent) &&
    !r.errors.includes("E-QUOTE") &&
    imu({ ...safe, cert: "none" }, safe.year, true);
  const actualRates =
    a &&
    Object.entries(
      a.property.months.reduce((out, m) => {
        const part = m.parts[0],
          k = fmt(part.pct * part.reduction, 3) + "%";
        out[k] = (out[k] || 0) + 1;
        return out;
      }, {}),
    )
      .map(([rate, n]) => rate + " per " + n + (n === 1 ? " mese" : " mesi"))
      .join(" · ");
  return (
    <Card title={"Imposte del " + p.type + " · " + safe.year}>
      {table.warning && (
        <Note alert>
          Aliquote da verificare. Usiamo il prospetto del {table.from}.
        </Note>
      )}
      <NeedMoney row={row} />
      {row.beforeImu && <PreTax row={row} />}
      {a && (
        <>
          {!lib && (
            <small>
              {certLabels[certificateMode(p)]} ·{" "}
              {certificateMode(p) === "none"
                ? "stima senza benefici"
                : "benefici subordinati alla conformità del contratto"}
            </small>
          )}
          <Pair label="Lordo annuo per la tua quota">{euro(a.gross)}</Pair>
          <Pair label={"Cedolare secca · " + a.ced.pct + "%"}>
            {euro(a.ced.tax)}
          </Pair>
          <Pair label="IMU annuale">{euro(a.property.tax)}</Pair>
          <Pair label="Netto dopo cedolare e IMU">{euro(a.afterTaxes)}</Pair>
          <Pair label="Altre spese">{euro(a.costs)}</Pair>
          <Pair label="Guadagno netto finale annuo" bold>
            {euro(a.net)}
          </Pair>
          <Pair label="Netto mensile equivalente" bold>
            {euro(round(D(a.net).div(12)))}
          </Pair>
          {a.netYield !== null && (
            <Pair label="Rendimento netto">{pct(a.netYield)}</Pair>
          )}
        </>
      )}
      <h3>Come si applica l’IMU</h3>
      <Pair label="IMU ordinaria">{pct(table.lib)}</Pair>
      {ordinary && (
        <Pair label="IMU senza agevolazioni">{euro(ordinary.tax)}</Pair>
      )}
      {!lib && (
        <>
          <Pair label="IMU comunale agevolata">{pct(table.con)}</Pair>
          <Pair label="Riduzione nazionale">{pct(100 * (1 - K.fattore))}</Pair>
          <Pair label="Aliquota con entrambi i benefici">
            {pct(table.con * K.fattore)}
          </Pair>
        </>
      )}
      {a && (
        <Pair label="Aliquota effettiva sull’abitazione">{actualRates}</Pair>
      )}
      {!lib && row.additional?.year > 0 && (
        <Note>
          <b>Se ottieni tutti i requisiti</b>
          <Pair label="Cedolare annuale">{euro(row.target.ced.tax)}</Pair>
          <Pair label="IMU dopo le riduzioni">
            {euro(row.target.property.tax)}
          </Pair>
          <Pair label="Risparmio ancora conseguibile" bold>
            {euro(row.additional.year)} all’anno
          </Pair>
          <small>
            {euro(row.additional.month)} al mese, a parità di canone.
          </small>
          {p.cert !== "two" && (
            <State>
              Ottieni l’attestazione bilaterale e documenta le variazioni.
            </State>
          )}
          {!p.resident && (
            <State>
              Verifica la residenza o dimora abituale dell’inquilino.
            </State>
          )}
          {!p.substitute && (
            <State>
              Presenta al Comune la dichiarazione sostitutiva con gli allegati.
            </State>
          )}
        </Note>
      )}
      {!lib && a && !row.taxConfirmed && row.saving > 0 && (
        <details>
          <summary>Se i benefici simulati non vengono riconosciuti</summary>
          <Pair label="Cedolare al 21%">{euro(row.currentTax.ced.tax)}</Pair>
          <Pair label="IMU ordinaria">{euro(row.currentTax.property.tax)}</Pair>
          <Pair label="Netto annuale di riferimento">
            {euro(row.currentTax.net)}
          </Pair>
          <p>
            Verifica requisiti, canone e documenti con entrambe le associazioni.
          </p>
        </details>
      )}
    </Card>
  );
}
export function TaxPage() {
  return (
    <Page
      title="Imposte e guadagno netto"
      sub="Solo cedolare secca. Inserisci la rendita e verifica le condizioni del contratto."
    >
      <Tabs />
      <PropertyDetails />
      <Input
        k="year"
        type="number"
        label="Anno da confrontare"
        step={1}
        min={2025}
        max={2099}
      />
      <Costs />
      <Requirements />
      <TaxBreakdown />
    </Page>
  );
}
function PreTax({ row }) {
  const { gross, ced } = row.beforeImu;
  return (
    <>
      <Pair label="Lordo annuo per la tua quota">{euro(gross)}</Pair>
      <Pair label={"Cedolare sul canone · " + ced.pct + "%"}>
        {euro(ced.tax)}
      </Pair>
      <small>
        Stima sul canone con l’ipotesi fiscale indicata. Con la rendita
        controlleremo anche la base minima catastale e calcoleremo IMU e netto.
      </small>
    </>
  );
}
function NetCard({ row, winning }) {
  const a = row.first,
    t = row.q.type,
    lib = t === free;
  return (
    <Card
      title={t + " anni · " + (lib ? "Libero" : "Concordato")}
      className={winning ? "chosen" : ""}
    >
      {winning && <span className="badge">Netto annuo più alto</span>}
      {row.q.rent > 0 && !row.q.errors.length && (
        <Pair label="Canone lordo mensile">{euro(row.q.rent)}</Pair>
      )}
      {row.beforeImu && <PreTax row={row} />}
      {a && (
        <>
          <Pair label="Netto mensile equivalente" bold>
            {euro(round(a.net / 12))}
          </Pair>
          <Pair label={"Netto nel " + a.y} bold>
            {euro(a.net)}
          </Pair>
          <Pair label="Lordo annuo per la tua quota">{euro(a.gross)}</Pair>
          <Pair label={"Cedolare annuale · " + a.ced.pct + "%"}>
            {euro(a.ced.tax)}
          </Pair>
          <Pair label="IMU annuale">{euro(a.property.tax)}</Pair>
          <Pair label="Netto dopo cedolare e IMU">{euro(a.afterTaxes)}</Pair>
          <Pair label="Altre spese">{euro(a.costs)}</Pair>
          <Pair label="Risparmio fiscale sul libero a pari canone">
            {euro(row.advantage)}
          </Pair>
          {row.parity != null && (
            <Pair label="4+4 per lo stesso netto al mese">
              {euro(row.parity)}
            </Pair>
          )}
          {a.netYield !== null && (
            <Pair label="Rendimento netto">{pct(a.netYield)}</Pair>
          )}
          {!lib && !row.taxConfirmed && row.saving > 0 && (
            <Pair label="Netto se i benefici non spettano">
              {euro(row.currentTax.net)}
            </Pair>
          )}
          {row.rejected && (
            <Note alert>
              Proposta fuori intervallo. Confronto al massimo dello scenario.
            </Note>
          )}
          <details>
            <summary>Netto e movimenti sul conto</summary>
            <Pair label="Flusso di cassa temporaneo">{euro(a.cash)}</Pair>
            <Pair label="Cedolare maturata">{euro(a.ced.tax)}</Pair>
            <Pair label="Saldo cedolare precedente">{euro(a.balanceCed)}</Pair>
            <Pair label="Acconti versati">{euro(a.ac.total)}</Pair>
            {a.loss > 0 && <Pair label="Morosità">{euro(a.loss)}</Pair>}
            <p>
              Il netto sottrae le imposte maturate. La cassa segue le somme
              incassate e i versamenti effettivi simulati. Nel primo anno senza
              acconti conserva {euro(a.ced.tax)} per il saldo dell’anno
              successivo. Non è guadagno aggiuntivo.
            </p>
          </details>
        </>
      )}
    </Card>
  );
}
export function Comparison() {
  const { p, r, safe } = useApp();
  const rows = r.rows.filter((x) => x.first);
  const choices = rows.slice().sort((x, y) => y.first.net - x.first.net);
  const best = choices[0];
  const reference = rows
    .slice()
    .sort((x, y) => y.currentTax.net - x.currentTax.net)[0];
  const extent = Math.max(1, ...choices.map((x) => Math.abs(x.first.net)));
  const bestTerm = rows.slice().sort((x, y) => y.netTotal - x.netTotal)[0];
  return (
    <Page
      title="Confronto economico"
      sub={
        "Anno " +
        safe.year +
        " · tua quota " +
        p.share +
        "%. Media mensile calcolata sul netto annuo diviso dodici."
      }
    >
      {best && (
        <Card
          className="graph"
          title={
            rows.length > 1 ? "Quale contratto conviene?" : "Netto annuale"
          }
        >
          {rows.length > 1 && (
            <p>
              <b>
                {best.q.type} · {euro(best.first.net)}
              </b>{" "}
              con le ipotesi indicate.{" "}
              {best.first.net === choices[1].first.net
                ? "Due o più contratti sono a pari merito."
                : euro(round(best.first.net - choices[1].first.net)) +
                  " in più del " +
                  choices[1].q.type +
                  " in un anno."}
            </p>
          )}
          <div
            className="bars"
            aria-label="Confronto dei netti annuali"
            role="group"
          >
            {rows.map((x) => (
              <div key={x.q.type} className={x === best ? "active" : ""}>
                <b>{x.q.type}</b>
                <div>
                  <i
                    style={{
                      width: (Math.abs(x.first.net) * 100) / extent + "%",
                      ...(x.first.net < 0 ? { background: "#ad4235" } : {}),
                    }}
                  />
                </div>
                <span>{euro(x.first.net)}</span>
              </div>
            ))}
          </div>
          <p>
            Le barre indicano il netto di competenza, in rosso eventuali
            perdite. {rows.some((x) => x.peak) && r.fiscalNote}
          </p>
          {rows.length > 1 && rows.some((x) => x.saving > 0) && (
            <p>
              Con il carico fiscale di riferimento, prima dei benefici da
              ottenere, il netto più alto è del{" "}
              <b>
                {reference.q.type} · {euro(reference.currentTax.net)}
              </b>
              .
            </p>
          )}
        </Card>
      )}
      {!r.focus.peak && <MissingRent />}
      {!+p.free && (
        <Link to="canoni">Indica il canone libero per aggiungere il 4+4</Link>
      )}
      {!best &&
        r.rows.some((x) => x.peak || (x.q.type === free && +p.free)) && (
          <NeedMoney row={r.rows.find((x) => x.peak) || r.rows.at(-1)} />
        )}
      {rows.some((x) => x.first.leased !== 12) && (
        <Note>Il periodo include mesi parziali o sfitti. {vacancyNote}</Note>
      )}
      {rows.length > 0 && (
        <Card title="Confronto su più anni">
          <Input
            k="years"
            label="Anni di confronto"
            min={1}
            max={40}
            step={1}
          />
          <p>
            Dal {safe.year} al {safe.year + safe.years - 1} per tutte le durate.
            Il netto cumulato più alto è del {bestTerm.q.type}. Nessun aumento
            ISTAT. Aliquote successive al 2026 da verificare.
          </p>
          {rows.map((x) => (
            <details key={x.q.type}>
              <summary>
                {x.q.type} · {euro(x.netTotal)} netti
              </summary>
              <Pair label="Canoni lordi">{euro(x.grossTotal)}</Pair>
              <Pair label="Imposte">{euro(x.taxTotal)}</Pair>
              <Pair label="Altre spese">{euro(x.costTotal)}</Pair>
              <Pair label="Netto cumulato" bold>
                {euro(x.netTotal)}
              </Pair>
            </details>
          ))}
        </Card>
      )}
      <div className="contractCards">
        {r.rows
          .filter(
            (x) =>
              x.peak || (x.q.type === free && +p.free && !x.q.errors.length),
          )
          .map((x) => (
            <NetCard
              key={x.q.type}
              row={x}
              winning={x === best && rows.length > 1}
            />
          ))}
      </div>
      <Card title="Durata per le prossime fasi">
        <Tabs />
        <p>
          Scegli il contratto per i moduli e le scadenze. Il primo numero indica
          gli anni iniziali, il secondo la proroga o il rinnovo.
        </p>
      </Card>
    </Page>
  );
}
