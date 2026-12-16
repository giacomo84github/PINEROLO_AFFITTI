import React from "react";

import { types } from "./model.js";
import { advances, f24, rates, youthPeriod } from "./finance.js";

import { annualRows, youthNote, vacancyNote } from "./report.js";
import {
  Card,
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
  Source,
} from "./ui.jsx";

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
export function Taxes() {
  const { p, safe, r, patch } = useApp(),
    term = youthPeriod(safe.start),
    { q, first: a } = r.current;
  const table = rates(p, +p.year),
    next = a && advances(a.ced.tax, p.isa);
  return (
    <>
      <Check
        k="empty"
        label="Nei mesi sfitti abitazione a disposizione da almeno 12 mesi, senza arredi né utenze"
      />
      <Check
        k="isa"
        label="Soggetto ISA · acconti in due rate uguali se dovuti"
      />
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
      <Alerts codes={[...q.errors, ...q.warnings, ...r.errors]} />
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
    </>
  );
}
export function Compare() {
  const { p, r } = useApp();
  return (
    <>
      <p>
        Il valore attuale netto (VAN) riporta i flussi futuri a oggi al tasso
        scelto. Qui somma solo i flussi di locazione. Il tasso interno di
        rendimento (TIR) considera anche acquisto e valore finale e individua il
        tasso che pareggia entrate e uscite attualizzate.
      </p>
      <Grid>
        <Input k="purchase" label="Prezzo acquisto per TIR" unit="€" />
        <Input k="sale" label="Valore finale per TIR" unit="€" />
      </Grid>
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
      <p>{vacancyNote}</p>
      <Rules ids="RED CED-08 IMU-01 IMU-03 DET-01 DUR" />
    </>
  );
}
