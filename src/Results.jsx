import React from "react";
import {
  Euro,
  TrendingUp,
  Wallet,
  MapPin,
  ArrowRight,
  Pencil,
  ArrowUpRight,
  HousePlus,
} from "lucide-react";
import { types } from "./model.js";
import { istat, advances, f24, rates, youthPeriod } from "./finance.js";
import { calendar } from "./dates.js";
import {
  comparison,
  draft,
  annualRows,
  youthNote,
  vacancyNote,
} from "./report.js";
import {
  Page,
  Certificate,
  Card,
  Tabs,
  Link,
  Grid,
  Input,
  Check,
  Table,
  Stats,
  Alerts,
  Rules,
  useApp,
  fmt,
  euro,
  pct,
  date,
  areaName,
  notice,
  Source,
} from "./ui.jsx";

function Status({ q }) {
  return (
    <span
      className={
        "badge " +
        (q.errors.length || q.excess || q.verdict === "W-INFERIORE"
          ? "red"
          : q.type !== "4+4" || q.warnings.length
            ? "amber"
            : "")
      }
    >
      {q.status}
    </span>
  );
}
function Warnings({ q }) {
  const { r, p } = useApp();
  return (
    <>
      <Alerts
        codes={[
          ...q.errors,
          ...r.errors,
          ...q.warnings,
          ...[rates(p, +p.year).warning].filter(Boolean),
        ]}
      />
      {Object.values(p.opts).some(Boolean) && (
        <p className="alert">
          Alternative interpretative attive. Verifica gli effetti nella sezione{" "}
          <a href="#fonti">Regole e fonti</a>.
        </p>
      )}
    </>
  );
}
export function Home() {
  const { p, r, reset, isExample, safe } = useApp(),
    { q, first } = r.current;
  const valid = !q.errors.length;
  const max = Math.max(
    1,
    ...r.rows.map((row) => Math.abs(row.first?.net || 0)),
  );
  const events = calendar(safe, p.type);
  const today = new Date().toLocaleDateString("sv-SE");
  const future = events.filter((e) => e.date >= today);
  const list = (future.length ? future : events).slice(0, 3);
  return (
    <>
      <div className="heading">
        <div>
          <h1>Panoramica</h1>
          <p>Canone e redditività del tuo immobile</p>
        </div>
        <button className="primary" onClick={() => reset()}>
          <HousePlus size={18} />
          Nuova pratica
        </button>
      </div>
      <section className="hero">
        <div>
          <span className="eyebrow">
            <MapPin size={15} /> Pinerolo · TO {isExample ? " / Esempio" : ""}
          </span>
          <h2>{p.address || p.name}</h2>
          <p>
            {+p.zone
              ? "Area " + p.zone + " · " + areaName[p.zone]
              : "Zona da scegliere"}{" "}
            <i /> {fmt(r.a.mq)} m² <i /> Subfascia {r.s.band}
          </p>
          <a href="#immobile" className="btn">
            <Pencil size={15} />
            Modifica immobile
          </a>
        </div>
      </section>
      <div className="split choice">
        <Tabs />
        <small>
          {p.type === "4+4" ? "Canone libero" : "Canone concordato"} · {p.year}
        </small>
      </div>
      <div className="kpis">
        {[
          [
            Euro,
            "Canone mensile",
            valid ? euro(q.rent) : "—",
            <Status q={q} />,
            "canoni",
          ],
          [
            Wallet,
            "Netto annuo",
            euro(first?.net),
            p.share + "% di proprietà",
            "imposte",
          ],
          [
            TrendingUp,
            "Rendimento netto",
            pct(first?.netYield),
            "Valore " + euro(p.price || null),
            "confronto",
          ],
        ].map(([Icon, title, note, hint, to]) => (
          <a href={"#" + to} key={title} className="card kpi">
            <span>
              <i>
                <Icon size={20} />
              </i>
              {title}
              <ArrowUpRight size={17} />
            </span>
            <strong>{note}</strong>
            <small>{hint}</small>
          </a>
        ))}
      </div>
      {(!valid ||
        !first ||
        q.warnings.some((w) => w !== "W-CERT-BILATERALE") ||
        Object.values(p.opts).some(Boolean) ||
        first?.property.table.warning) && <Warnings q={q} />}
      <div className="dashboard">
        <Card title="Netto annuo" aside={<Link to="confronto">Confronta</Link>}>
          <div className="bars">
            {r.rows.map((row) => (
              <div
                key={row.q.type}
                className={row === r.current ? "active" : ""}
              >
                <b>{row.q.type}</b>
                <div>
                  <i
                    style={{
                      width: (100 * Math.abs(row.first?.net || 0)) / max + "%",
                    }}
                  />
                </div>
                <span>{euro(row.first?.net)}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card
          title="Prossime scadenze"
          aside={
            <a
              href="#scadenze"
              className="jump"
              aria-label="Vai allo scadenzario"
            >
              <ArrowRight size={18} />
            </a>
          }
        >
          {list.map((e) => (
            <a className="event" href="#scadenze" key={e.id}>
              <time>
                {e.date.slice(-2)}
                <small>
                  {new Date(e.date + "T12:00").toLocaleString("it", {
                    month: "short",
                  })}
                </small>
              </time>
              <span>
                {e.title}
                <small>{date(e.date)}</small>
              </span>
            </a>
          ))}
        </Card>
      </div>
      <Rules ids="VAL-06 MAG-00 RED IMU-03 CED-07" />
    </>
  );
}
function PerType({ dict, type, label, unit, help }) {
  const { p, patch } = useApp();
  return (
    <Input
      label={label}
      unit={unit}
      k={type}
      obj={p[dict]}
      help={help}
      on={(v) => patch({ [dict]: { ...p[dict], [type]: v } })}
    />
  );
}
export function Rent() {
  const { p, r } = useApp(),
    { q } = r.current;
  return (
    <Page
      title="Canoni"
      sub="Verifica una proposta o usa il valore massimo della tabella."
    >
      <Card title="Canone libero">
        <Input k="free" label="4+4 · importo mensile" unit="€" />
      </Card>
      <Card title="Intervalli mensili">
        <Table
          head={[
            "Durata",
            "€/m²",
            "Minimo",
            "Massimo teorico",
            "Scelto",
            "Stato",
          ]}
          rows={r.rows.map(({ q: t }) => [
            t.type,
            t.top
              ? fmt(t.low) + " – " + fmt(t.top)
              : t.type === "4+4"
                ? "Libero"
                : "—",
            ...["min", "max", "rent"].map((k) =>
              euro(t.errors.length ? null : t[k]),
            ),
            <Status q={t} />,
          ])}
        />
        <p>
          Il massimo teorico usa le percentuali massime delle voci selezionate.
          Il minimo esclude i bonus facoltativi. Gli estremi non garantiscono la
          validità della singola proposta.
        </p>
      </Card>
      <Tabs />
      {!+p.zone && (
        <Link to="immobile">Scegli la zona per i canoni concordati</Link>
      )}
      {q.type !== "4+4" && q.top != null && (
        <Card title={"Concordato " + p.type} aside={<Status q={q} />}>
          <Grid>
            <PerType
              type={p.type}
              dict="values"
              label="Valore scelto"
              unit="€/m²"
              help={"Vuoto = massimo di " + fmt(q.top)}
            />
            <PerType
              type={p.type}
              dict="offers"
              label="Canone proposto"
              unit="€"
              help={"Vuoto = calcolato · " + euro(q.calc)}
            />
          </Grid>
          <Stats
            list={[
              ["Base mensile", euro(q.base)],
              ["Variazione", pct(q.delta)],
              ["Valore implicito", fmt(q.implicit, 4) + " €/m²"],
              ["Annuo", euro(q.errors.length ? null : q.annual)],
            ]}
          />
          {q.excess > 0 && (
            <p>
              Eccedenza di {euro(q.excess)} al mese, {euro(q.yearExcess)}{" "}
              all’anno.
            </p>
          )}
          <Rules ids="VAL MAG-00 ATT" />
        </Card>
      )}
      <Warnings q={q} />
      {draft(p, r).length > 0 && (
        <Card
          title="Bozza di attestazione"
          aside={<Source file="All08">Allegato 8</Source>}
        >
          <Table head={["Campo", "Bozza da verificare"]} rows={draft(p, r)} />
          <p>Inclusa nel PDF. {notice}</p>
        </Card>
      )}
      <Link primary to="imposte">
        Verifica le imposte
      </Link>
    </Page>
  );
}
export function Taxes() {
  const { p, safe, r, patch } = useApp(),
    term = youthPeriod(safe.start),
    { q, first: a } = r.current;
  const table = rates(p, +p.year),
    next = a && advances(a.ced.tax, p.isa);
  return (
    <Page
      title="Imposte e residenza"
      sub={
        "Simulazione con opzione per la sola cedolare secca. Aggiornamento ISTAT sospeso · " +
        pct(istat())
      }
    >
      <Tabs />
      <Card title="Requisiti delle agevolazioni">
        <Grid>
          <Input k="year" label="Anno fiscale" min={2025} max={2099} step={1} />
          <Certificate />
        </Grid>
        <Check
          k="waiver"
          label="Rinuncia espressa agli aumenti nel contratto o raccomandata preventiva"
        />
        <Check
          k="substitute"
          label="Dichiarazione sostitutiva IMU con certificazione bilaterale e copia del contratto"
        />
        <Check
          k="resident"
          label="Residenza o dimora abituale del conduttore nell’alloggio"
        />
        {p.resident && (
          <Grid>
            <Input
              type="date"
              k="resFrom"
              label="Abitazione principale dal (vuoto = inizio)"
            />
            <Input
              type="date"
              k="resTo"
              label="Fino al (vuoto = intero contratto)"
            />
          </Grid>
        )}
        <Check
          k="empty"
          label="Nei mesi sfitti abitazione a disposizione da almeno 12 mesi, senza arredi né utenze"
        />
        <Check
          k="isa"
          label="Soggetto ISA · acconti in due rate uguali se dovuti"
        />
        <p>
          La residenza del locatore non condiziona l’aliquota. Per il concordato
          il conduttore richiede la residenza entro 30 giorni dalla
          registrazione. Per l’anagrafe vale anche il termine di 20 giorni dal
          trasferimento. La TARI resta a carico del conduttore.
        </p>
        <Rules ids="ATT CED RES" />
      </Card>
      <Card title="Detrazione per il conduttore">
        <Grid>
          <Input k="income" label="Reddito complessivo" unit="€" />
          <Input k="age" label="Età a inizio contratto" step={1} max={120} />
          <Input k="tenants" label="Intestatari" min={1} max={100} step={1} />
        </Grid>
        <Check
          k="young"
          label="Residenza del giovane diversa dall’abitazione principale dei genitori"
        />
        <p>
          Si applica la detrazione più favorevole, proporzionata ai mesi e
          divisa fra gli intestatari. Verificare anche l’incapienza.
        </p>
        <p>
          <strong>
            Giovani · {term.first}–{term.last} · stima interpretativa
          </strong>
        </p>
        <p>{youthNote}</p>
        <p>
          Verifica la residenza, il reddito fino a 15.493,71 € e l’età da 20 a
          30 anni in ciascun periodo. L’età è stimata aggiungendo un anno a ogni
          gennaio. <Source file="TUIR_">TUIR</Source>
        </p>
        <Stats list={[["Detrazione individuale", euro(a?.deduction)]]} />
        <Rules ids="DET" />
      </Card>
      <Warnings q={q} />
      {a && (
        <>
          <Card title={"Cedolare secca · " + a.ced.pct + "%"}>
            <Stats
              list={[
                ["Base intera", euro(a.ced.base)],
                ["Imposta per quota", euro(a.ced.tax)],
                ["Saldo 1842 anno precedente", euro(a.balanceCed)],
                ["Giugno 1840", euro(a.ac.june)],
                ["Novembre 1841", euro(a.ac.nov)],
              ]}
            />
            <p>
              Acconti {a.y + 1} sullo storico · giugno {euro(next.june)},
              novembre {euro(next.nov)}. Il primo anno di opzione non ci sono
              acconti. Dal secondo il saldo si ottiene sottraendo gli acconti
              all’imposta dell’anno precedente.
            </p>
          </Card>
          <Card
            title={"IMU · " + p.year}
            aside={<Source file="MEF_Prospetto">Prospetto</Source>}
          >
            <Stats
              list={[
                ["Totale per quota", euro(a.property.tax)],
                ["Acconto indicativo", euro(a.advance)],
                ["Saldo", euro(a.balance)],
              ]}
            />
            <p>
              F24 · 3918 · G674 · importi arrotondati {euro(f24(a.advance))} e{" "}
              {euro(f24(a.balance))}. Acconto simulato al 50% con le aliquote
              dell’anno precedente. Verificare l’effettivo possesso del primo
              semestre.
            </p>
            <Table
              head={["Unità", "Rendita", "Imponibile", "Imposta"]}
              rows={a.property.units.map((u) => [
                u.category + (u.extra ? " aggiuntiva" : ""),
                euro(u.rent),
                euro(u.base),
                euro(u.tax),
              ])}
            />
            <details>
              <summary>Dettaglio mensile</summary>
              <Table
                head={[
                  "Mese",
                  "Locato",
                  "Abitazione principale",
                  "Aliquota abitazione",
                  "Fattore",
                  "IMU totale",
                ]}
                rows={a.property.months.map((m) => [
                  m.first.slice(5, 7),
                  m.occupied ? "Sì" : "No",
                  m.residence ? "Sì" : "No",
                  pct(m.parts[0].pct),
                  fmt(m.parts[0].reduction),
                  euro(m.total),
                ])}
              />
            </details>
            <Rules ids="IMU" />
          </Card>
        </>
      )}
      <Card title="Aliquote IMU annuali">
        <p>
          Prospetto ID 741 confermato nel 2026. Per gli anni successivi verifica
          il portale MEF dopo il 28 ottobre. Le modifiche manuali restano nella
          pratica.
        </p>
        <Grid>
          {[
            ["con", "Concordato"],
            ["lib", "Ordinaria"],
            ["vuoto", "A disposizione"],
          ].map(([key, label]) => (
            <Input
              key={key}
              obj={table}
              k={key}
              label={label}
              max={10}
              step="0.001"
              unit="%"
              on={(v) =>
                patch({
                  rates: {
                    ...p.rates,
                    [p.year]: {
                      con: table.con,
                      lib: table.lib,
                      vuoto: table.vuoto,
                      [key]: v,
                    },
                  },
                })
              }
            />
          ))}
        </Grid>
        <button
          onClick={() => {
            const copy = { ...p.rates };
            delete copy[p.year];
            patch({ rates: copy });
          }}
        >
          Ripristina anno
        </button>
      </Card>
      <Link primary to="confronto">
        Confronta i rendimenti
      </Link>
    </Page>
  );
}
export function Compare() {
  const { p, r } = useApp();
  return (
    <Page
      title="Confronto economico"
      sub="Importi di competenza per la quota di proprietà selezionata."
    >
      <Card title={"Risultati · " + p.year}>
        <Table
          head={["Contratto", ...types]}
          rows={comparison(p, r).map((row) => [
            row[0],
            ...row
              .slice(1, -1)
              .map((v) =>
                row.at(-1) === "money"
                  ? euro(v)
                  : row.at(-1) === "percent"
                    ? pct(v)
                    : v,
              ),
          ])}
        />
        <p>
          Le stime dei concordati presuppongono accesso alla cedolare ridotta.
          Il pareggio è indicativo per 12 mesi pieni, senza morosità e con
          canone superiore al minimo catastale. Gli importi mancanti richiedono
          dati o correzioni.
        </p>
        <p>
          {vacancyNote} <Source file="DLGS23_">D.Lgs. 23/2011</Source>
        </p>
        <Rules ids="RED CED-08 IMU-01 IMU-03 DET-01 DUR" />
      </Card>
      <Tabs />
      <Warnings q={r.current.q} />
      <Card title="Valore e spese del locatore">
        <Grid>
          {Object.entries({
            price: "Valore immobile",
            purchase: "Prezzo acquisto per TIR",
            sale: "Valore finale per TIR",
            condo: "Condominio non ripetibile",
            maintenance: "Manutenzione straordinaria",
            insurance: "Assicurazione",
            certificate: "Attestazione · solo concordati",
            service: "Assistenza o registrazione",
            energy: "APE",
          }).map(([k, label]) => (
            <Input key={k} k={k} label={label} unit="€" />
          ))}
        </Grid>
        <small>
          Spese annue per l’intero immobile. Inserisci il costo medio annuo per
          gli importi una tantum.
        </small>
      </Card>
      <Card title="Ipotesi pluriennali">
        <Grid>
          <Input
            k="years"
            label="Orizzonte in anni"
            min={1}
            max={40}
            step={1}
          />
          <Input k="discount" label="Attualizzazione" unit="%" min={-99} />
          {Object.entries({
            vacant: "Sfitto per anno",
            arrears: "Morosità per anno",
            legal: "Di cui con intimazione o ingiunzione",
            gap: "Sfitto tra contratti",
          }).map(([k, label]) => (
            <Input key={k} k={k} label={label} unit="mesi" max={12} step={1} />
          ))}
          <Input
            k="release"
            label="Probabilità di rilascio al rinnovo"
            unit="%"
            max={100}
          />
          <Input
            k="growth"
            label="Variazione 4+4 al nuovo contratto"
            unit="%"
            min={-100}
          />
          {types.slice(0, 4).map((t) => (
            <PerType
              key={t}
              type={t}
              dict="newCaps"
              label={t + " · nuovo canone a rinnovo"}
              unit="€"
            />
          ))}
        </Grid>
        <Check k="cash" label="Usa i flussi di cassa per cumulato, VAN e TIR" />
        <p>
          Nessun ISTAT. Dopo il primo ciclo completo si ponderano le nuove
          condizioni con la probabilità di rilascio. Per i concordati indica i
          valori del nuovo accordo, altrimenti continua il canone corrente. Lo
          sfitto atteso è ripartito sui primi mesi locati dell’anno. La cassa
          sottrae la morosità e considera gli acconti e il saldo differito,
          senza conguaglio dopo l’orizzonte.
        </p>
      </Card>
      {r.current.years && (
        <Card title={"Proiezione · " + p.type}>
          <Alerts
            codes={
              r.current.years.some((y) => y.property.table.warning)
                ? ["W-DATI-SCADUTI"]
                : []
            }
          />
          <Stats
            list={[
              ["Cumulato", euro(r.current.total)],
              ["VAN", euro(r.current.van)],
              ["TIR", pct(r.current.tir)],
            ]}
          />
          <Table
            head={annualRows([])[0]}
            rows={annualRows(r.current.years)
              .slice(1)
              .map(([y, n, ...v]) => [y, n, ...v.map(euro)])}
          />
        </Card>
      )}
      <Link primary to="scadenze">
        Apri lo scadenzario
      </Link>
    </Page>
  );
}
