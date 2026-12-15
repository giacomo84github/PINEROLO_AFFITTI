import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useArchive, OfflineCard, FileButton } from "./Offline.jsx";
import { toWorld } from "./geo.js";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Download, Navigation, Phone, Mail } from "lucide-react";
import offices from "../DOCUMENTAZIONE/ELENCO_UFFICI.json";
import tasks from "../DOCUMENTAZIONE/OBBLIGHI_E_SCADENZE.md?raw";
import questions from "../DOCUMENTAZIONE/QUESTIONI_NORMATIVE_APERTE.md?raw";
import catalog from "./data/fonti.json";
import { youthNote } from "./report.js";
import { calendar, days } from "./dates.js";

import {
  Page,
  Card,
  Tabs,
  Link,
  Grid,
  Input,
  Check,
  Rules,
  useApp,
  date,
  Source,
  rules,
} from "./ui.jsx";
import { download, ics } from "./export.js";
const MD = ({ text }) => (
  <div className="md">
    <Markdown
      remarkPlugins={[remarkGfm]}
      components={{ h1: ({ children }) => <h3>{children}</h3> }}
    >
      {text}
    </Markdown>
  </div>
);
export function Schedule() {
  const { p, safe } = useApp();
  const events = calendar(safe, p.type);
  const [filter, set] = useState("");
  const late = p.registered > events.find((e) => e.id === "rli")?.date;
  return (
    <Page
      title="Scadenzario"
      sub="Date di calendario e termini fiscali adeguati ai festivi nazionali."
    >
      <Tabs />
      <Card title="Date del contratto">
        <Grid>
          {Object.entries({
            sign: "Stipula",
            start: "Decorrenza",
            registered: "Registrazione effettiva",
            move: "Trasferimento",
            demand: "Diffida per residenza",
            transfer: "Cessione",
            revision: "Rinegoziazione",
            end: "Risoluzione anticipata",
          }).map(([k, label]) => (
            <Input key={k} k={k} type="date" label={label} />
          ))}
        </Grid>
        {late && (
          <p className="alert">
            Registrazione tardiva · minimo indicativo di{" "}
            {p.registered > days(events.find((e) => e.id === "rli").date, 30)
              ? 250
              : 150}{" "}
            € prima del ravvedimento. Da verificare, Q-23.
          </p>
        )}
        <p>
          Le comunicazioni successive dipendono dalla data effettiva di
          registrazione. Alla prima scadenza il diniego del locatore è possibile
          solo per i motivi dell’art. 3. Con la clausola g il conduttore può
          recedere con tre mesi di preavviso, altrimenti sei per gravi motivi.
        </p>
        <Rules ids="REG RES DUR IMU-08 CED-11" />
      </Card>
      <Card
        title="Calendario"
        aside={
          <button
            onClick={() =>
              download(
                "scadenze.ics",
                ics(events, p.type),
                "text/calendar;charset=utf-8",
              )
            }
          >
            <Download size={16} />
            Calendario .ics
          </button>
        }
      >
        <Input
          k="filter"
          label="Anno da visualizzare"
          options={[
            ["", "Tutti gli anni"],
            ...new Set(events.map((e) => e.date.slice(0, 4))),
          ]}
          obj={{ filter }}
          on={set}
        />
        {events
          .filter((e) => e.date.startsWith(filter))
          .map((e) => (
            <div key={e.id} className="deadline">
              <b>{date(e.date)}</b>
              <span>
                {e.title}
                {e.holiday && (
                  <small>
                    {e.raw === e.date
                      ? "Sabato o festivo · termine civile invariato"
                      : "Differito dal " + date(e.raw)}
                  </small>
                )}
              </span>
            </div>
          ))}
      </Card>
      <Link to="documenti" primary>
        Documenti necessari
      </Link>
    </Page>
  );
}
const todo = tasks
  .split("## 4. Documenti necessari")[1]
  .split("## 5.")[0]
  .split(/### 4\.\d /)
  .slice(1)
  .map((s) => s.trim().split("\n").filter(Boolean));
todo.splice(3, 0, [
  "Proroga e rinnovo",
  "- Comunicazioni di rinnovo o disdetta e ricevute.",
  "- Modello RLI di proroga e conferma della cedolare.",
  "- Nuove condizioni e aggiornamento della documentazione, se necessario.",
]);
export function Documents() {
  const { p, patch } = useApp();
  return (
    <Page
      title="Documenti"
      sub="Modelli ufficiali e liste di controllo della pratica."
    >
      <Card title="Moduli in PDF">
        <div className="files">
          {Object.entries({
            All03: "Contratto concordato",
            All08: "Attestazione di congruità",
            All10: "Oneri accessori",
            All11: "Arredo minimo",
            AE_RLI_Mod: "Modello RLI",
            AE_RLI_Ist: "Istruzioni RLI",
            IMU_Contratti: "Dichiarazione sostitutiva IMU",
            IMU_Comunicazione: "Perdita agevolazioni",
            Lista_: "Firmatari",
            "00_Accordo": "Accordo territoriale",
          }).map(([k, v]) => (
            <Source file={k} key={k}>
              {v}
            </Source>
          ))}
        </div>
      </Card>
      <Link to="fonti">Scarica i documenti per usarli offline</Link>
      <Card title="Lista di controllo">
        {todo.map(([title, ...lines], i) => (
          <details key={i} open={!i}>
            <summary>{title}</summary>
            {lines.map((l, j) => {
              const k = i + "-" + j;
              return (
                <Check
                  key={k}
                  k={k}
                  label={l.replace(/^\s*- /, "")}
                  obj={p.done}
                  on={(v) => patch({ done: { ...p.done, [k]: v } })}
                />
              );
            })}
          </details>
        ))}
      </Card>
      <Card title="Adempimenti e sanzioni">
        <details>
          <summary>Guida completa per fase</summary>
          <MD text={tasks} />
        </details>
        <Rules ids="REG CON APE" />
      </Card>
    </Page>
  );
}
function OfficeMap({ rows, choose, online }) {
  const ref = useRef();
  useEffect(() => {
    const m = L.map(ref.current, {
      zoomControl: false,
      scrollWheelZoom: false,
      attributionControl: false,
    });
    L.control
      .zoom({ zoomInTitle: "Ingrandisci", zoomOutTitle: "Riduci" })
      .addTo(m);
    const pin = rows.filter((o) => o.indirizzo.comune === "Pinerolo");
    const coords = rows.map((o) => [o.coordinate.lat, o.coordinate.lon]);
    if (coords.length)
      m.fitBounds(coords, {
        paddingTopLeft: [80, 48],
        paddingBottomRight: [44, 48],
        maxZoom: 16,
      });
    else m.setView([44.88, 7.33], 13);
    const markers = L.layerGroup().addTo(m);
    // Raggruppa i punti che si coprirebbero alla scala corrente.
    function drawMarkers() {
      markers.clearLayers();
      const clusters = [];
      coords.forEach((pt, i) => {
        const { x, y } = m.latLngToLayerPoint(pt);
        const nearby = clusters.find(
          (c) => Math.abs(x - c.x) < 48 && Math.abs(y - c.y) < 48,
        );
        if (nearby) nearby.group.push(rows[i]);
        else clusters.push({ pt, x, y, group: [rows[i]] });
      });
      for (const { pt, group } of clusters) {
        const n = offices.uffici.indexOf(group[0]) + 1;
        const marker = L.marker(pt, {
          title: group.map((o) => o.nome).join(" · "),
          icon: L.divIcon({
            className: "marker",
            iconSize: [44, 44],
            html: group.length > 1 ? group.length + "×" : String(n),
          }),
        }).addTo(markers);
        marker.on("click", () => choose(group));
      }
    }
    drawMarkers();
    m.on("zoomend", drawMarkers);
    if (online) {
      L.control.attribution({ prefix: false }).addTo(m);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '© <a href="https://www.openstreetmap.org/copyright">contributori OpenStreetMap</a>',
      }).addTo(m);
    } else if (pin.length && pin.length === rows.length) {
      // Immagine dell’accordo rettificata localmente per il centro.
      (async () => {
        const geo = await (await fetch("./zone.geojson")).json();
        if (!ref.current || !m.getContainer()._leaflet_id) return;
        const bounds = [
          [4600, 550],
          [7000, 2700],
        ].map(([x, y]) => toWorld(geo.metadata, x, y).reverse());
        const img = new Image();
        img.onload = () => {
          if (!m.getContainer()._leaflet_id) return;
          const c = document.createElement("canvas");
          c.width = 1200;
          c.height = 1075;
          c.getContext("2d").drawImage(
            img,
            2300,
            275,
            1200,
            1075,
            0,
            0,
            1200,
            1075,
          );
          L.imageOverlay(c.toDataURL(), bounds, { opacity: 0.23 }).addTo(m);
        };
        img.src = "./accordo.webp";
      })().catch(() => {});
    }
    return () => m.remove();
  }, [rows, online]);
  return (
    <div
      className="map schematic"
      ref={ref}
      aria-label="Mappa schematica degli uffici"
    />
  );
}
export function Offices() {
  const [online, allow] = useState(false);
  const [town, setTown] = useState("Pinerolo"),
    [kind, setKind] = useState(""),
    [search, setSearch] = useState(""),
    [chosen, choose] = useState([]);
  const rows = React.useMemo(
    () =>
      offices.uffici.filter(
        (o) =>
          o.indirizzo.comune.startsWith(town) &&
          (o.lato || o.tipo).startsWith(kind) &&
          [o.nome, o.indirizzo.via, ...o.competenze]
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [town, kind, search],
  );
  const filter = (label, v, set, options) => (
    <Input
      label={label}
      k="k"
      obj={{ k: v }}
      type="search"
      options={options}
      on={(n) => {
        set(n);
        choose([]);
      }}
    />
  );
  return (
    <Page
      title="Uffici e associazioni"
      sub="33 sedi a Pinerolo e Torino · dati del 15/12/2026"
    >
      <Card>
        <Grid>
          {filter("Comune", town, setTown, [
            ["", "Tutti"],
            "Pinerolo",
            "Torino",
          ])}
          {filter("Tipo", kind, setKind, [
            ["", "Tutti"],
            ["ente_pubblico", "Enti pubblici"],
            ["proprietari", "Proprietari"],
            ["inquilini", "Inquilini"],
            ["studenti", "Studenti"],
            ["da_verificare", "Da verificare"],
          ])}
          {filter("Cerca per nome o servizio", search, setSearch)}
        </Grid>
        <Check
          k="online"
          obj={{ online }}
          on={allow}
          label="Carica strade online da OpenStreetMap"
          help="Solo su richiesta. Il server delle mappe riceve indirizzo IP e area visualizzata, senza i dati della pratica."
        />
        <OfficeMap rows={rows} choose={choose} online={online} />
        <small>
          Mappa schematica · numeri della rubrica, × per sedi vicine o
          condivise. Tocca un gruppo per vedere gli uffici, ingrandisci per
          separarli. Coordinate ©{" "}
          <a href="https://www.openstreetmap.org/copyright">
            contributori OpenStreetMap
          </a>{" "}
          · ODbL 1.0. Verifica gli orari prima della visita.
        </small>
      </Card>
      <div className="split">
        <h2>{chosen.length || rows.length} risultati</h2>
        {chosen.length > 0 && (
          <button onClick={() => choose([])}>Mostra tutti</button>
        )}
      </div>
      {(chosen.length ? chosen : rows).map((o) => (
        <Card key={o.id} title={offices.uffici.indexOf(o) + 1 + " · " + o.nome}>
          <p>
            {o.indirizzo.via}, {o.indirizzo.cap} {o.indirizzo.comune} ·
            precisione {o.coordinate.precisione.replaceAll("_", " ")}
          </p>
          <p>{o.competenze.join(" · ")}</p>
          <div className="row">
            {o.telefoni.map((n) => (
              <a className="btn" key={n} href={"tel:" + n.replaceAll(" ", "")}>
                <Phone size={15} />
                {n}
              </a>
            ))}
            {[...o.email, o.pec].filter(Boolean).map((n) => (
              <a className="btn" key={n} href={"mailto:" + n}>
                <Mail size={15} />
                {n}
              </a>
            ))}
            <a
              className="btn"
              href={
                "https://www.google.com/maps/dir/?api=1&destination=" +
                o.coordinate.lat +
                "," +
                o.coordinate.lon
              }
              target="_blank"
              rel="noreferrer"
            >
              <Navigation size={15} />
              Indicazioni
            </a>
          </div>
          <p>{o.orari_stato}</p>
          {o.orari &&
            Object.entries(o.orari).map(([d, h]) => (
              <div key={d}>
                {d} · {h.join(", ") || "chiuso"}
              </div>
            ))}
          <small>
            {o.note}{" "}
            <a href={o.fonte.url} target="_blank" rel="noreferrer">
              Fonte ↗
            </a>
          </small>
        </Card>
      ))}
    </Page>
  );
}
const alternatives = {
  2: {
    single:
      "Simula i benefici nazionali anche con una firma. Per quelli comunali e le voci certificate restano necessarie entrambe.",
  },
  6: {
    home: "Usa il solo alloggio per la soglia",
    join: "Raccorda le discontinuità a 41 e 51 m²",
    floor: "Estendi il minimo a 80,40 m² nella fascia 80–80,40",
  },
  7: { lift: "Somma le sottovoci 6 compatibili, salvo k" },
  8: { kitchen: "Consenti 17 con e", noEH: "Escludi il cumulo di e e h" },
  9: { either: "Per f basta che manchi una delle due garanzie" },
  10: {
    partial:
      "Permetti percentuali parziali anche per gli importi fissi positivi",
  },
  12: {
    parking: "Posto coperto non chiuso al 80%",
    veranda: "Verande al 25% (Q-12 invece del valore zero del §4.2)",
    cap: "Limita lo scoperto usando la mansarda bassa ponderata",
  },
  15: { noResidence: "Simula l’aliquota locale anche senza residenza" },
  16: {
    extra: "Riduzione al 75% anche per le pertinenze ulteriori",
    noAnnex: "Niente riduzione al 75% per le pertinenze ammesse",
  },
  17: { limitExtension: "Simula il tetto 3+2 in proroga e rinnovo" },
  18: { noMinus: "Escludi la riduzione energetica obbligatoria se presente b" },
  24: {
    noStack:
      "Non cumulare la riduzione del minimo e quella energetica nel limite inferiore",
  },
};
export function Sources() {
  const { p, patch, offline } = useApp(),
    archive = useArchive(offline),
    [term, search] = useState("");
  const hit = (s) => s.toLowerCase().includes(term.toLowerCase());
  return (
    <Page
      title="Regole e fonti"
      sub="Accordo dal 1° gennaio 2025 · pacchetto del 15 dicembre 2026"
    >
      <OfflineCard archive={archive} />
      <Card title="25 questioni normative">
        <p>
          22 aperte, 2 parzialmente risolte e Q-25 risolta. Usa le alternative
          solo per confronto. Le letture interpretative vanno confermate dalle
          associazioni. Le questioni senza alternativa operativa sono
          informative.
        </p>
        <button
          onClick={() =>
            patch({ opts: {}, depositDate: "2025-01-22", renewYears: 4 })
          }
        >
          Ripristina letture prudenti
        </button>
        {questions
          .split(/^## Q-/m)
          .slice(1)
          .map((text, i) => {
            const n = i + 1,
              [title, ...body] = text.split("\n"),
              opts = Object.entries(alternatives[n] || {});
            return (
              <details key={n}>
                <summary>
                  Q-{title.replaceAll("**", "")}
                  {opts.some(([k]) => p.opts[k]) ? " · alternativa attiva" : ""}
                </summary>
                {opts.map(([k, label]) => (
                  <Check
                    key={k}
                    k={k}
                    label={label}
                    obj={p.opts}
                    on={(v) => patch({ opts: { ...p.opts, [k]: v } })}
                  />
                ))}
                {n === 1 && <Link to="imposte">Aliquote annuali</Link>}
                {n === 4 && (
                  <Input
                    type="date"
                    k="depositDate"
                    label="Data deposito da confermare"
                  />
                )}
                {n === 5 && <Link to="immobile">Seleziona la zona</Link>}
                {n === 22 && (
                  <Input
                    k="renewYears"
                    min={1}
                    max={20}
                    step={1}
                    label="Durata pattuita del rinnovo dopo l’ottavo anno"
                  />
                )}
                {n === 5 ? (
                  <p>
                    L’elenco viario non è pubblicato. I confini digitalizzati
                    sono indicativi. GPS e coordinate servono a mostrare il
                    punto. Scegli la zona manualmente e, in caso di dubbio,
                    chiedi conferma all’Ufficio Casa o a un’associazione
                    firmataria.
                  </p>
                ) : (
                  <MD text={body.join("\n")} />
                )}
              </details>
            );
          })}
      </Card>
      <Card title="Altra questione interpretativa · detrazione giovani">
        <p>{youthNote}</p>
        <Link to="imposte">Controlla il periodo della pratica</Link>
      </Card>
      <Card title="Archivio normativo">
        <Input
          label="Cerca fra 105 regole e 77 documenti"
          type="search"
          k="term"
          obj={{ term }}
          on={search}
        />
        <details open={!!term}>
          <summary>Regole · ID, fonte e certezza</summary>
          {rules
            .filter((v) => hit(v.join(" ")))
            .map(([k, ...v]) => (
              <article key={k}>
                <b>{k}</b> {v.filter(Boolean).join(" · ")}
              </article>
            ))}
        </details>
        {Array.from({ length: 8 }, (_, i) =>
          catalog.filter(
            (c) => c.fonte.startsWith("FONTI/0" + (i + 1)) && hit(c.fonte),
          ),
        )
          .filter((a) => a.length)
          .map((group) => (
            <details key={group[0].fonte} open={!!term}>
              <summary>
                {group[0].fonte.split("/")[1].replaceAll("_", " ")}
              </summary>
              {group.map(({ fonte, sha256, url, note }) => (
                <article key={fonte}>
                  <a href={"./" + fonte} target="_blank" rel="noreferrer">
                    {fonte.split("/").at(-1)}
                  </a>{" "}
                  <div className="row">
                    <a href={url} target="_blank" rel="noreferrer">
                      Sito ufficiale ↗
                    </a>
                    <FileButton archive={archive} path={fonte} />
                  </div>
                  {note && <small>{note}</small>}
                  <small>SHA-256 · {sha256}</small>
                </article>
              ))}
            </details>
          ))}
        {archive.index && (
          <details>
            <summary>Documentazione F01</summary>
            {Object.keys(archive.index)
              .filter((path) => path.startsWith("DOCUMENTAZIONE/") && hit(path))
              .map((path) => (
                <article key={path} className="row">
                  <a href={"./" + path} download>
                    {path.split("/").at(-1)}
                  </a>
                  <FileButton archive={archive} path={path} />
                </article>
              ))}
          </details>
        )}
        <p>
          12.288 combinazioni concordate, 6.144 compatibili e un contratto
          libero.{" "}
          <a download href="./DOCUMENTAZIONE/MATRICE_COMBINAZIONI.tsv">
            Scarica matrice
          </a>
        </p>
        <a href="./DOCUMENTAZIONE/FONTI_NORMATIVE.md">
          Inventario e limiti della verifica
        </a>
      </Card>
    </Page>
  );
}
