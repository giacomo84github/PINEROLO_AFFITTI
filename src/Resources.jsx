import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useArchive, OfflineCard, FileButton } from "./Offline.jsx";
import { toWorld } from "./geo.js";
import { Navigation, Phone, Mail } from "lucide-react";
import offices from "../DOCUMENTAZIONE/ELENCO_UFFICI.json";
import catalog from "./data/fonti.json";

import { Page, Card, Grid, Input, Check, useApp, rules } from "./ui.jsx";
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
    // A ogni cambio di filtro il contenitore resta lo stesso ma Leaflet
    // ricrea la mappa. Il caricamento appartiene solo all’istanza corrente.
    const request = new AbortController();
    let img;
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
        const geo = await (
          await fetch("./zone.geojson", { signal: request.signal })
        ).json();
        if (request.signal.aborted) return;
        const bounds = [
          [4600, 550],
          [7000, 2700],
        ].map(([x, y]) => toWorld(geo.metadata, x, y).reverse());
        img = new Image();
        img.onload = () => {
          if (request.signal.aborted) return;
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
    return () => {
      request.abort();
      if (img) img.onload = null;
      m.remove();
    };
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
export function Sources() {
  const { offline } = useApp(),
    archive = useArchive(offline),
    [term, search] = useState("");
  const hit = (s) => s.toLowerCase().includes(term.toLowerCase());
  return (
    <Page
      title="Regole e fonti"
      sub="Accordo dal 1° gennaio 2025 · fonti del 15/12/2026 · zona aggiornata con V-01 del 16/12/2026"
    >
      <OfflineCard archive={archive} />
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
      </Card>
    </Page>
  );
}
