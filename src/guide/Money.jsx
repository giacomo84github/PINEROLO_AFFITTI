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
  Certificate,
  Link,
  Tabs,
  useApp,
  euro,
  pct,
  fmt,
  areaName,
} from "../ui.jsx";
import { K, round, example } from "../model.js";
import { annual, imu, rates } from "../finance.js";
import { vacancyNote } from "../report.js";
import { free } from "./decisions.js";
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
import { Taxes as MoreTaxes, Compare as MoreCompare } from "../Results.jsx";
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
          <Link to="dotazioni">Controlla le caratteristiche</Link>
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
            <NeedMoney row={focus} />
            <small>
              {focus.q.type === free
                ? "Ipotesi di cedolare secca al 21%."
                : "Stima condizionata alla conformità e alle agevolazioni. Verifica i requisiti nelle imposte."}
            </small>
            <Link to="confronto">Quale durata conviene?</Link>
          </Card>
          <Card title="Canoni mensili">
            {usable.map((x) => (
              <Pair key={x.q.type} label={x.q.type + " anni"}>
                {x.peak ? euro(x.min) + " – " + euro(x.max) : euro(x.q.rent)}
              </Pair>
            ))}
            <Link to="canoni">Scegli o verifica l’importo</Link>
          </Card>
        </>
      )}
      {started ? (
        <Card title="Stato della pratica">
          <div className="progressLabel">
            <strong>{12 - data.length} di 12 verifiche di base</strong>
            <small>Stima preliminare</small>
          </div>
          <div className="meter">
            <i style={{ width: (100 * (12 - data.length)) / 12 + "%" }} />
          </div>
          {data.map(([to, title]) => (
            <Link key={title} to={to}>
              {title}
            </Link>
          ))}
          <a href="#immobile" className="btn">
            Modifica immobile
          </a>
        </Card>
      ) : (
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
            <Link to="pratiche">Apri una pratica</Link>
            <button onClick={() => reset(example)}>Apri esempio</button>
          </div>
        </Card>
      )}
      {started && (
        <Card title="Il tuo percorso">
          {steps.map(([k, title], i) => (
            <a key={k} className="stepLink" href={"#" + k}>
              <b>{i + 1}</b>
              {title}
              <ChevronRight size={16} />
            </a>
          ))}
        </Card>
      )}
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
    <Card title="A che punto sei?">
      {choice(
        "waiver",
        "Hai rinunciato agli aumenti nel contratto o tramite raccomandata preventiva?",
      )}
      <small>
        Serve per l’opzione della cedolare secca. Nessun aggiornamento ISTAT
        durante l’opzione.
      </small>
      {p.type !== free && (
        <>
          <Certificate />
          <p>
            È il controllo delle associazioni sulla corrispondenza tra contratto
            e accordo locale. Puoi stimare l’affitto anche prima di ottenerlo.
          </p>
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
          <p>
            Conta la situazione dell’inquilino. La residenza del proprietario
            non modifica la cedolare.
          </p>
          <Link to="documenti">Come ottenere attestazione e agevolazioni</Link>
        </>
      )}
    </Card>
  );
}
function TaxBreakdown() {
  const { p, r, safe, advanced } = useApp();
  const row = r.current,
    lib = p.type === free,
    table = rates(safe, +safe.year);
  const actual = row.currentTax,
    future = row.first;
  const hypothetical =
    advanced &&
    !lib &&
    future &&
    (p.opts.single || p.opts.noResidence || p.opts.extra || p.opts.noAnnex)
      ? annual(safe, p.type, row.q.rent)
      : null;
  const actualRates =
    actual &&
    Object.entries(
      actual.property.months.reduce((out, m) => {
        const part = m.parts[0];
        const key = fmt(part.pct * part.reduction, 3) + "%";
        out[key] = (out[key] || 0) + 1;
        return out;
      }, {}),
    )
      .map(([rate, n]) => rate + " per " + n + (n === 1 ? " mese" : " mesi"))
      .join(" · ");
  const validRent =
    +p.rent > 0 &&
    !p.extras.some((e) => !+e.rent) &&
    !r.errors.includes("E-QUOTE");
  const ordinary = validRent && imu({ ...safe, cert: "none" }, safe.year, true);
  return (
    <>
      <Card title={"Imposte del " + p.type + " · " + safe.year}>
        <p>
          Solo cedolare secca.{" "}
          {p.waiver
            ? "Rinuncia agli aumenti indicata."
            : "Importi nell’ipotesi di rinuncia agli aumenti e opzione alla registrazione."}
        </p>
        {table.warning && (
          <Note alert>
            Aliquote da verificare. Usiamo il prospetto del {table.from} o i
            valori personalizzati.
          </Note>
        )}
        <Pair label="IMU ordinaria">{pct(table.lib)}</Pair>
        {ordinary && (
          <Pair label="IMU senza agevolazioni">{euro(ordinary.tax)}</Pair>
        )}
        {!lib && (
          <>
            <Pair label="IMU comunale agevolata">{pct(table.con)}</Pair>
            <Pair label="Riduzione nazionale">
              {pct(100 * (1 - K.fattore))}
            </Pair>
            <Pair label="Aliquota effettiva con entrambe">
              {pct(table.con * K.fattore)}
            </Pair>
            <small>
              Per l’abitazione nei mesi agevolati. La prima unità per categoria
              delle pertinenze è valutata separatamente.
            </small>
          </>
        )}
        <NeedMoney row={row} />
        {row.beforeImu && <PreTax row={row} />}
        {actual && (
          <>
            <h3>
              {row.taxConfirmed
                ? "Con i requisiti indicati"
                : "Riferimento senza benefici non confermati"}
            </h3>
            {!row.taxConfirmed && (
              <p>
                La cedolare ordinaria al 21% è un riferimento allo stesso
                canone. La tassazione del concordato dipende dall’attestazione,
                non possiamo darla per acquisita.
              </p>
            )}
            <Pair label={"Cedolare secca · " + actual.ced.pct + "%"}>
              {euro(actual.ced.tax)}
            </Pair>
            <Pair label="IMU annuale">{euro(actual.property.tax)}</Pair>
            <Pair label="Aliquota effettiva sull’abitazione">
              {actualRates}
            </Pair>
            {hypothetical && (
              <Note>
                Con l’interpretazione alternativa attiva, sulla base dei dati
                dichiarati, l’IMU sarebbe {euro(hypothetical.property.tax)}.
                Verifica prima di applicare questa ipotesi.
              </Note>
            )}
            <Pair label="Netto annuo di riferimento" bold>
              {euro(actual.net)}
            </Pair>
            {!lib && (
              <>
                <h3>Se ottieni le agevolazioni</h3>
                <Pair label="Cedolare secca · 10%">{euro(future.ced.tax)}</Pair>
                <Pair label="IMU dopo le riduzioni">
                  {euro(future.property.tax)}
                </Pair>
                <Pair label="Risparmio ancora conseguibile" bold>
                  {euro(row.saving)}
                </Pair>
                {!row.taxConfirmed && (
                  <State>
                    Fai verificare contratto e documentazione da entrambe le
                    associazioni.
                  </State>
                )}
                {!p.resident && (
                  <State>
                    Verifica la residenza o dimora abituale dell’inquilino per i
                    mesi richiesti.
                  </State>
                )}
                {!p.substitute && (
                  <State>
                    Presenta al Comune la dichiarazione sostitutiva con gli
                    allegati.
                  </State>
                )}
              </>
            )}
            <Pair label="Netto mensile equivalente" bold>
              {euro(round(future.net / 12))}
            </Pair>
            <Pair
              label={"Netto nel " + safe.year + (lib ? "" : " con benefici")}
            >
              {euro(future.net)}
            </Pair>
          </>
        )}
        <Link to="confronto">Confronta il netto delle cinque durate</Link>
      </Card>
    </>
  );
}
export function TaxPage() {
  const { p, advanced } = useApp();
  return (
    <Page
      title="Imposte e guadagno netto"
      sub="Dati del proprietario. Per le spese indica gli importi annuali dell’intero immobile."
    >
      <Tabs />
      <PropertyDetails />
      <Card title="Spese e valore">
        <Grid>
          {Object.entries({
            condo: "Condominio a tuo carico",
            maintenance: "Manutenzione straordinaria",
            insurance: "Assicurazione",
            certificate: "Attestazione, solo per i concordati",
            service: "Assistenza o registrazione",
            energy: "Certificato energetico",
            price: "Valore della casa per il rendimento",
          }).map(([k, label]) => (
            <Input key={k} k={k} label={label} unit="€" />
          ))}
        </Grid>
        <p>
          Il calcolo include solo le spese inserite. Per quelle una tantum usa
          il costo medio annuo.
        </p>
      </Card>
      <Requirements />
      <Input
        k="year"
        type="number"
        label="Anno da confrontare"
        step={1}
        min={2025}
        max={2099}
      />
      <TaxBreakdown />
      {advanced && <MoreTaxes />}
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
        Stima sul canone, ipotizzando il contratto conforme. Con la rendita
        controlleremo anche la base minima catastale e calcoleremo IMU e netto.
      </small>
    </>
  );
}
function NetCard({ row, winning }) {
  const { p } = useApp(),
    a = row.first,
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
          <small>
            {lib
              ? "Con opzione per la cedolare e rinuncia agli aumenti."
              : "Con contratto conforme, attestazione, residenza e dichiarazioni IMU. Controlla i requisiti nelle imposte."}
          </small>
          {!lib && (
            <Pair label="Netto con tassazione di riferimento">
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
  const { p, r, safe, advanced } = useApp();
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
            perdite. Per i concordati il confronto presuppone che si ottengano
            le agevolazioni.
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
          <Link to="imposte">Verifica i requisiti e le spese</Link>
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
      {advanced && <MoreCompare />}
    </Page>
  );
}
