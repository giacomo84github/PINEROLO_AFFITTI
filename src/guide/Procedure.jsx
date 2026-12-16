import React, { useState } from "react";
import { CalendarPlus } from "lucide-react";
import {
  Page,
  Card,
  Tabs,
  Grid,
  Input,
  Source,
  Check,
  Link,
  date,
  useApp,
  Certificate,
  Rules,
} from "../ui.jsx";
import { calendar, days } from "../dates.js";
import { download, ics } from "../export.js";
import { free, today } from "./decisions.js";
import { Note } from "./Common.jsx";
import { DocumentArchive } from "../Resources.jsx";

function phases(lib) {
  return [
    [
      "Prima del contratto",
      "Proprietario",
      "Prima di pubblicare l’offerta",
      "Catasto, tecnico e Comune",
      "Controlla uso, planimetria, misure e classe energetica. Metti l’attestato energetico a disposizione dell’inquilino.",
      "Visura, planimetria, attestato energetico e documenti delle parti",
      "All00",
      "Carta delle zone",
    ],
    [
      "Attestazione",
      "Proprietario e inquilino",
      "Con la bozza, prima di registrare",
      "Associazioni firmatarie",
      lib
        ? "Per il canone libero questa verifica dell’accordo non è richiesta."
        : "Fai controllare canone e clausole e richiedi l’attestazione di congruità.",
      "Bozza, scheda dei conteggi, visura, planimetria, APE, foto e fatture dei lavori o degli arredi",
      "All08",
      "Modello di attestazione",
    ],
    [
      "Stipula",
      "Entrambe le parti",
      "Alla firma",
      "Tra le parti o presso le associazioni",
      "Firma il contratto. Indica la rinuncia agli aumenti, la consegna dell’APE e le eventuali clausole concordate. Allega l’inventario se arredato.",
      "Documenti e codici fiscali, dati catastali, contratto e allegati",
      lib ? "All10" : "All03",
      lib ? "Oneri accessori" : "Contratto concordato",
      "Bollo non dovuto con cedolare integrale",
    ],
    [
      "Registrazione",
      "Proprietario",
      "Entro 30 giorni dalla firma o dall’inizio se precedente",
      "Agenzia delle Entrate, sportello o RLI web",
      "Registra il contratto con il modello RLI e scegli la cedolare. Comunicalo a inquilino e amministratore entro i successivi 60 giorni.",
      "Contratto firmato, allegati, codici fiscali e dati catastali",
      "AE_RLI_Mod",
      "Modello RLI",
      "Registro e bollo 0,00 € con cedolare integrale",
    ],
    [
      "Residenza",
      "Inquilino",
      "Entro 20 giorni dal trasloco" +
        (lib ? "" : ", richiesta anche entro 30 giorni dalla registrazione"),
      "Anagrafe del Comune o portale ANPR",
      lib
        ? "Se cambia dimora abituale, dichiara il trasferimento."
        : "Richiedi la residenza. Se l’inquilino non la chiede, il proprietario invia una diffida e dopo altri 30 giorni senza esito avvisa il Comune.",
      "Identità, estremi di registrazione e dichiarazione di residenza",
      "servizio_cambio",
      "Servizio cambio residenza",
    ],
    [
      "IMU",
      "Proprietario",
      "Entro il 30 giugno dell’anno successivo alla variazione",
      "Ufficio Tributi di Pinerolo e dichiarazione telematica",
      lib
        ? "Verifica se sono intervenute variazioni da dichiarare. Non applicare le agevolazioni del concordato."
        : "Consegna contratto, attestazione bilaterale e dichiarazione sostitutiva. Presenta anche la dichiarazione IMU telematica. Verifica residenza e mesi.",
      "Visura, contratto e ricevuta di registrazione" +
        (lib ? "" : ", attestazione e dichiarazioni"),
      lib ? "MEF_Prospetto" : "IMU_Contratti",
      lib ? "Prospetto aliquote" : "Dichiarazione sostitutiva IMU",
    ],
    [
      "Adempimenti annuali",
      "Proprietario",
      "16 giugno e 16 dicembre per l’IMU, saldo e acconti cedolare secondo calendario",
      "Agenzia delle Entrate, banca o intermediario",
      "Verifica la dichiarazione dei redditi. Paga con modello F24 e conserva le ricevute. Prepara il rendiconto delle spese.",
      "Contratto, conteggi, precedente dichiarazione, quietanze e F24",
      "scheda_cedolare-secca-come-si-paga",
      "Pagamento cedolare",
    ],
    [
      "Proroga",
      "Proprietario",
      "Entro 30 giorni dalla scadenza",
      "Agenzia delle Entrate",
      "Comunica la proroga anche se tacita. Conferma la cedolare e verifica le condizioni del rinnovo.",
      "Contratto registrato, ricevute e modello RLI",
      "AE_RLI_Ist",
      "Istruzioni RLI",
      "0,00 € con cedolare integrale",
    ],
    [
      "Cessazione",
      "Proprietario e inquilino",
      "Alla riconsegna, risoluzione anticipata entro 30 giorni",
      "Immobile, Agenzia delle Entrate e Ufficio Tributi",
      "Firma il verbale di riconsegna. Comunica la risoluzione anticipata con RLI e la perdita di eventuali benefici IMU.",
      "Verbale, contratto, ricevute e dati di registrazione",
      lib ? "AE_RLI_Mod" : "IMU_Comunicazione",
      lib ? "Modello RLI" : "Perdita agevolazioni",
      "Risoluzione 0,00 € in cedolare. La cessione è diversa e costa 67,00 €",
    ],
  ];
}
export function Procedure() {
  const { p, patch, advanced } = useApp();
  const lib = p.type === free;
  return (
    <Page
      title="Documenti e stipula"
      sub="Segui i passaggi in ordine. Spuntare un promemoria non attiva agevolazioni."
    >
      <Tabs />
      {!lib && (
        <Card title="Che cos’è l’attestazione di congruità?">
          <p>
            Un’associazione che ha firmato l’accordo controlla che il canone e
            le clausole lo rispettino. Per un contratto non assistito serve a
            documentare il diritto ai benefici fiscali.
          </p>
          <p>
            Occorrono le firme di un’associazione dei proprietari e una degli
            inquilini per l’IMU comunale, i lavori di ristrutturazione, gli
            acquisti di arredi, le dotazioni superiori, la riduzione del minimo,
            il verde condominiale e gli interventi energetici, antisismici o di
            accessibilità nell’alloggio.
          </p>
          <p>
            Negli altri casi la necessità della seconda firma è da confermare.
            Per prudenza la simulazione richiede entrambe per considerare i
            requisiti acquisiti.
          </p>
          <Certificate />
          <Check
            k="documented"
            label="Ho le motivazioni da indicare in contratto e le prove delle variazioni, incluse fatture e fotografie necessarie"
          />
          <Check
            k="interventions"
            label="Ho i documenti per gli interventi energetici, antisismici o di accessibilità dichiarati"
          />
          <Link to="uffici">Trova le associazioni firmatarie</Link>
        </Card>
      )}
      <Card title="Dati per la bozza">
        <p>
          Sono facoltativi per la stima. Conservali su un dispositivo personale.
        </p>
        <Grid>
          {Object.entries({
            owner: "Proprietario",
            ownerId: "Codice fiscale e nascita del proprietario",
            tenant: "Inquilino",
            tenantId: "Codice fiscale e nascita dell’inquilino",
            cadastral: "Foglio, particella e subalterno",
          }).map(([k, label]) => (
            <Input key={k} type="text" k={k} label={label} />
          ))}
        </Grid>
      </Card>
      <Card title="Procedura in nove fasi">
        {phases(lib).map(
          ([name, who, when, where, what, docs, id, label, cost], i) => {
            const key = "fase" + p.type + i;
            return (
              <details key={key} open={i === 0 || undefined}>
                <summary>
                  {p.done[key] ? "✓ " : ""}
                  {i + 1}. {name}
                </summary>
                <p>
                  <b>{who}</b> · {when}
                </p>
                <p>{what}</p>
                <h3>Dove andare</h3>
                <p>{where}</p>
                <h3>Cosa portare</h3>
                <p>{docs}</p>
                <p>
                  {cost ||
                    "Verifica eventuali costi con l’ufficio o l’associazione."}
                </p>
                <div className="row">
                  <Source file={id}>{label}</Source>
                  <Link to="uffici">Contatti</Link>
                </div>
                <Check
                  k={key}
                  obj={p.done}
                  label="Fase completata"
                  on={(v) => patch({ done: { ...p.done, [key]: v } })}
                />
              </details>
            );
          },
        )}
      </Card>
      <Link to="fonti">Archivio completo e download offline</Link>
      {advanced && <DocumentArchive />}
    </Page>
  );
}
const owner = (e) =>
  ["res", "move"].includes(e.id)
    ? "Inquilino"
    : /^(expiry|cancel|income)/.test(e.id)
      ? "Entrambe le parti"
      : "Proprietario";
const task = (e) =>
  e.id.startsWith("ced1")
    ? "Saldo della cedolare e primo acconto, se dovuto"
    : e.id.startsWith("ced2")
      ? "Secondo acconto della cedolare o versamento unico, se dovuto"
      : e.title
          .replace(/ · Q-\d+/, "")
          .replace(/ · art\. 3/, "")
          .replace(/ · 39\d+/, "")
          .replace(/\b(184\d|L[12])\b/g, "")
          .replace("RLI", "Modello di registrazione")
          .replace("cessione · 67 €", "cessione · 67,00 €");
export function Agenda() {
  const { p, patch, safe, advanced } = useApp();
  const [filter, choose] = useState("30");
  const events =
    p.sign && p.start && (!p.end || p.end >= p.start)
      ? calendar(safe, p.type)
      : [];
  const now = today();
  const mark = (e) => "evento-" + p.type + "-" + e.id + "-" + e.date;
  const active = events.filter((e) => !p.done[mark(e)]);
  const next = active.find((e) => e.date >= now);
  const late = active.filter((e) => e.date < now);
  const list =
    filter === "overdue"
      ? late
      : events.filter(
          (e) =>
            filter === "all" ||
            (filter === "30"
              ? e.date >= now && e.date <= days(now, 30)
              : e.date.startsWith(filter)),
        );
  const toFile = (items) =>
    download(
      "scadenze.ics",
      ics(
        items.map((e) => ({
          ...e,
          title: owner(e) + " · " + (advanced ? e.title : task(e)),
        })),
        p.type,
      ),
      "text/calendar;charset=utf-8",
    );
  const line = (e) => (
    <article key={mark(e)} className="agenda">
      <span className="eyebrow">
        {date(e.date)} · {owner(e)}
      </span>
      <Check
        k={mark(e)}
        label={advanced ? e.title : task(e)}
        obj={p.done}
        on={(v) => patch({ done: { ...p.done, [mark(e)]: v } })}
      />
      {e.holiday && (
        <small>
          {e.raw === e.date
            ? "Sabato o festivo, termine civile invariato"
            : "Differito dal " + date(e.raw)}
        </small>
      )}
      <button onClick={() => toFile([e])}>
        <CalendarPlus size={16} />
        Aggiungi al calendario
      </button>
    </article>
  );
  return (
    <Page
      title="Scadenzario"
      sub="Inserisci le date del contratto per calcolare i termini. Le spunte si conservano quando salvi."
    >
      <Tabs />
      <Card title="Date del contratto">
        <Grid>
          <Input k="sign" label="Stipula" type="date" />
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
          <Input k="registered" label="Registrazione effettiva" type="date" />
        </Grid>
        <details>
          <summary>Trasloco, diffida e variazioni</summary>
          <Grid>
            {Object.entries({
              move: "Trasferimento",
              demand: "Diffida per residenza",
              transfer: "Cessione",
              revision: "Rinegoziazione",
              end: "Risoluzione anticipata",
            }).map(([k, label]) => (
              <Input key={k} k={k} type="date" label={label} />
            ))}
          </Grid>
        </details>
        {!events.length && (
          <Note>
            Indica stipula e decorrenza. Se specifichi una cessazione, deve
            essere successiva o uguale all’inizio.
          </Note>
        )}
        {!!events.length &&
          p.registered > events.find((e) => e.id === "rli").date && (
            <Note alert>
              Registrazione oltre il termine. Verifica il ravvedimento e la
              sanzione minima indicativa di{" "}
              {p.registered > days(events.find((e) => e.id === "rli").date, 30)
                ? "250,00"
                : "150,00"}{" "}
              € con l’Agenzia.
            </Note>
          )}
        {advanced && <Rules ids="REG RES DUR IMU-08 CED-11" />}
      </Card>
      {!!events.length && (
        <>
          <Card title="Prossimo adempimento">
            {next ? (
              line(next)
            ) : (
              <p>Nessun adempimento futuro nella simulazione.</p>
            )}
            {!!late.length && (
              <button onClick={() => choose("overdue")}>
                {late.length} date passate da controllare
              </button>
            )}
          </Card>
          <Card title="Calendario">
            <div className="row">
              {[
                ["30", "Prossimi 30 giorni"],
                [now.slice(0, 4), "Anno corrente"],
                ["all", "Calendario completo"],
              ].map(([key, title]) => (
                <button
                  key={key}
                  aria-pressed={filter === key}
                  onClick={() => choose(key)}
                >
                  {title}
                </button>
              ))}
            </div>
            <button onClick={() => toFile(events)}>Calendario .ics</button>
            <small>
              Esporta tutte le date. Verifica ogni anno i termini fiscali. Le
              alternative di versamento non vanno sommate.
            </small>
            {!list.length && <p>Nessuna data nel periodo scelto.</p>}
            {list.map(line)}
          </Card>
        </>
      )}
    </Page>
  );
}
