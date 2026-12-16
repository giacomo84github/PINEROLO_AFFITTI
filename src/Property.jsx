import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed, Plus, Trash2 } from "lucide-react";
import {
  K,
  D,
  round,
  labels,
  zones,
  groups,
  elements,
  bonuses,
  energy,
} from "./model.js";
import { locate, toWorld } from "./geo.js";
import {
  Page,
  Certificate,
  Card,
  Input,
  Check,
  Grid,
  Rules,
  Stats,
  Alerts,
  Link,
  Source,
  fmt,
  pct,
  euro,
  useApp,
} from "./ui.jsx";
export function Zone() {
  const { p, patch, geo } = useApp();
  const point = React.useMemo(
    () =>
      geo && p.lat !== "" && p.lon !== ""
        ? locate(geo, [+p.lon, +p.lat])
        : null,
    [p.lat, p.lon, geo],
  );
  const ref = useRef(),
    map = useRef(),
    [error, setError] = useState("");
  function select(lat, lon) {
    patch({ lat: lat.toFixed(7), lon: lon.toFixed(7) });
  }
  useEffect(() => {
    if (!geo) return;
    const m = L.map(ref.current, {
      crs: L.CRS.Simple,
      minZoom: -4,
      maxZoom: 1,
      zoomSnap: 0.25,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
    });
    L.control
      .zoom({ zoomInTitle: "Ingrandisci", zoomOutTitle: "Riduci" })
      .addTo(m);
    L.imageOverlay(
      "./accordo.webp",
      [
        [-5079, 0],
        [0, 14291],
      ],
      {
        alt: "Carta ufficiale di Pinerolo con Centro in rosso, Semicentro in blu e Periferia in grigio",
      },
    ).addTo(m);
    m.setView([-2250, 5050], -2);
    m.on("click", (e) => {
      const [lon, lat] = toWorld(geo.metadata, e.latlng.lng, -e.latlng.lat);
      select(lat, lon);
    });
    map.current = m;
    return () => m.remove();
  }, [geo]);
  useEffect(() => {
    if (!point?.onMap) return;
    const { x, y } = point;
    const dot = L.circleMarker([-y, x], {
      radius: 10,
      color: "white",
      weight: 4,
      fillColor: "#102f2e",
      fillOpacity: 1,
    }).addTo(map.current);
    map.current.setView([-y, x], -0.5, { animate: false });
    return () => {
      dot.remove();
    };
  }, [point]);
  return (
    <Card
      title="Zona dell’immobile"
      aside={<Source file="All00">Mappa ufficiale</Source>}
    >
      <p>
        Guarda la mappa e premi uno dei tre pulsanti colorati per scegliere la
        zona. Se tocchi la mappa sposti solo il punto. Senza una scelta il
        canone concordato resta sospeso. Il 4+4 libero non richiede la zona.
      </p>
      <div className="zones">
        {zones.map((name, i) => (
          <button
            key={i}
            aria-pressed={+p.zone === i + 1}
            className={"zone z" + i}
            onClick={() => patch({ zone: i + 1 })}
          >
            <i />
            <span>
              Area {i + 1} · {["Rossa", "Blu", "Grigia"][i]}
              <small>{name}</small>
            </span>
          </button>
        ))}
      </div>
      <small>
        Area 2 in legenda “Semiperiferia”. L’Area 3 comprende il resto del
        comune, non evidenziato.
      </small>
      {+p.zone > 0 ? (
        <button onClick={() => patch({ zone: null })}>
          Annulla scelta della zona
        </button>
      ) : null}
      <p className="alert">
        I confini digitalizzati e il punto sulla carta sono indicativi. Nel
        collaudo sono stati stimati scarti di 80–120 m. Per prudenza considera
        un margine di circa 150 m. Se hai dubbi, lascia la zona vuota e chiedi
        conferma al Comune o a un’associazione firmataria.
      </p>
      <div
        className="map"
        ref={ref}
        aria-label="Mappa indicativa. Puoi usare le coordinate in alternativa."
      />
      <div className="row">
        {[
          ["Abbadia", 1130],
          ["Centro", 5050],
          ["Riva", 12100],
        ].map(([label, x]) => (
          <button
            key={label}
            onClick={() =>
              map.current?.setView([x === 12100 ? -1200 : -2250, x], -1.6)
            }
          >
            {label}
          </button>
        ))}
        <button
          onClick={() => {
            setError("");
            if (!navigator.geolocation) return setError("GPS non disponibile");
            navigator.geolocation.getCurrentPosition(
              ({ coords }) => select(coords.latitude, coords.longitude),
              () =>
                setError(
                  "Posizione non disponibile. Inserisci le coordinate o tocca la mappa.",
                ),
            );
          }}
        >
          <LocateFixed size={16} />
          GPS
        </button>
        <button onClick={() => patch({ lat: "", lon: "" })}>
          Cancella punto
        </button>
      </div>
      <p>
        Se sei presso l’immobile, premi GPS per mostrare la posizione del
        dispositivo. Altrimenti tocca la carta o inserisci le coordinate. La
        zona resta quella scelta a mano. L’indirizzo resta sul dispositivo.
      </p>
      <Grid>
        <Input k="lat" label="Latitudine" min={-90} max={90} step="any" />
        <Input k="lon" label="Longitudine" min={-180} max={180} step="any" />
      </Grid>
      {error && <p role="status">{error}</p>}
      {point && !point.onMap && (
        <p role="status">
          Il punto è fuori dalla carta. Verifica le coordinate e il Comune
          dell’immobile.
        </p>
      )}
      {!+p.zone && p.type !== "4+4" && <Alerts codes={["E-ZONA"]} />}
      <small>
        Q-05 · Cartografia comunale · © contributori OpenStreetMap (ODbL) ·{" "}
        <a href="https://github.com/openpolis/geojson-italy">
          ISTAT 2026 via geojson-italy (CC BY)
        </a>{" "}
        ·{" "}
        <a href="./zone.geojson" download>
          GeoJSON
        </a>
      </small>
      <Rules ids="ZON" />
    </Card>
  );
}
export function Property() {
  const { p, patch, r } = useApp();
  return (
    <Page
      title="Immobile e zona"
      sub="Dati della locazione nel Comune di Pinerolo."
    >
      <Card title="Dati della pratica">
        <Grid>
          <Input k="name" type="text" label="Nome pratica" />
          <Input k="address" type="text" label="Indirizzo e civico" />
          <Input k="sign" type="date" label="Data di stipula" />
          <Input k="start" type="date" label="Decorrenza" />
          <Input k="owner" type="text" label="Locatore" />
          <Input k="tenant" type="text" label="Conduttore" />
          <Input
            k="ownerId"
            type="text"
            label="Locatore · codice fiscale e nascita"
          />
          <Input
            k="tenantId"
            type="text"
            label="Conduttore · codice fiscale e nascita"
          />
        </Grid>
        <Check
          k="company"
          label="Locatore società, ente, grande proprietà o nell’esercizio di impresa, arte o professione"
        />
        <Check
          k="tenantCompany"
          label="Conduttore nell’esercizio di impresa o professione"
        />
        <Check
          k="excluded"
          label="Immobile fuori Pinerolo o uso escluso"
          help="Locazioni parziali, transitorie, per studenti, brevi, turistiche, sublocazioni o usi non abitativi."
        />
        <Alerts
          codes={r.current.q.errors.filter((k) =>
            ["E-FUORI-AMBITO", "E-DATE"].includes(k),
          )}
        />
        <Rules ids="AMB CED-01 CED-02 CED-03" />
      </Card>
      <Zone />
      <Card title="Catasto e proprietà">
        <Grid>
          <Input
            k="category"
            label="Categoria abitazione"
            options={Array.from({ length: 11 }, (_, i) => "A/" + (i + 1))}
          />
          <Input k="rent" label="Rendita abitazione" unit="€" />
          <Input
            k="cadastral"
            label="Foglio, particella e subalterno"
            type="text"
          />
          <Input
            k="share"
            label="Quota da simulare"
            min={0.01}
            max={100}
            unit="%"
          />
        </Grid>
        {["extras", "others"].map((key, i) => (
          <div key={key}>
            <h3>{i ? "Altri comproprietari" : "Pertinenze locate insieme"}</h3>
            <small>
              {i
                ? "Indica le altre quote fino al 100%. Ogni locatore sceglie la cedolare separatamente."
                : "La prima unità per categoria accede all’aliquota agevolata se spettante."}
            </small>
            {p[key].map((row, j) => {
              const field = (k, label, options) => (
                <Input
                  {...options}
                  label={label}
                  k={k}
                  obj={row}
                  on={(v) =>
                    patch({
                      [key]: p[key].map((e, l) =>
                        l === j ? { ...e, [k]: v } : e,
                      ),
                    })
                  }
                />
              );
              return (
                <div key={j} className="inline">
                  {i
                    ? field("name", "Nome", { type: "text" })
                    : field("category", "Categoria", {
                        options: ["C/2", "C/6", "C/7"],
                      })}
                  {i
                    ? field("share", "Quota", { unit: "%", max: 100 })
                    : field("rent", "Rendita", { unit: "€" })}
                  <button
                    aria-label="Elimina riga"
                    onClick={() =>
                      patch({ [key]: p[key].filter((_, l) => l !== j) })
                    }
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              );
            })}
            <button
              onClick={() =>
                patch({
                  [key]: [
                    ...p[key],
                    i ? { name: "", share: "" } : { category: "C/6", rent: "" },
                  ],
                })
              }
            >
              <Plus size={16} />
              Aggiungi {i ? "comproprietario" : "pertinenza"}
            </button>
          </div>
        ))}
        <Alerts codes={r.errors} />
        <Rules ids="IMU-01 IMU-03 CED-13" />
      </Card>
      <Link primary to="superfici">
        Continua con le superfici
      </Link>
    </Page>
  );
}
export function Areas() {
  const {
    p,
    r: { a },
  } = useApp();
  return (
    <Page
      title="Superfici"
      sub="Inserisci i metri quadrati calpestabili al netto dei muri, senza duplicare le pertinenze."
    >
      <Card>
        <Stats
          list={[
            ["Convenzionale", fmt(a.conv) + " m²"],
            ["Dopo la lettera a", fmt(a.mq) + " m²"],
            ["Variazione", pct(a.lift)],
          ]}
        />
        <Alerts codes={a.warnings} />
      </Card>
      <Card title="Misure nette">
        <Grid>
          {Object.keys(labels).map((k) => (
            <Input
              key={k}
              k={k}
              unit="m²"
              label={labels[k]}
              help={
                "× " +
                fmt(a.k[k]) +
                " → " +
                fmt(a.parts[k]) +
                " m²" +
                (k === "Sc" ? " (con limite)" : "")
              }
            />
          ))}
        </Grid>
        <p>
          Le misure senza coefficiente restano escluse. Per le verande si segue
          la lettura prudente del §4.2.{" "}
          <a href="#fonti">Alternative Q-06 e Q-12</a>
        </p>
        <Input
          k="contractArea"
          label="Superficie in contratto per verificare la tolleranza (facoltativa)"
          unit="m²"
        />
        {+p.contractArea > 0 && (
          <p>
            Scostamento {pct(a.delta)} · soglia {a.tolerance}% ·{" "}
            {a.change ? "Rivedere il canone" : "Canone invariato"}
          </p>
        )}
        <Rules ids="SUP MAG-A" />
      </Card>
      <Link primary to="dotazioni">
        Scegli le dotazioni
      </Link>
    </Page>
  );
}
export function Equipment() {
  const {
    p,
    patch,
    r: { s },
  } = useApp();
  return (
    <Page
      title="Dotazioni"
      sub="Seleziona le caratteristiche documentabili dell’alloggio secondo l’Allegato 1."
    >
      <Card className="sticky">
        <Stats
          list={[
            ["Punti", fmt(s.P, 1)],
            ["Elementi", s.N],
            ["Subfascia", s.band],
            ["Bonus j", s.j ? "Soglia raggiunta" : "Non raggiunta"],
          ]}
        />
      </Card>
      <Card title="Certificazioni">
        <Certificate />
        <Check
          k="interventions"
          label="Documentazione degli interventi 21, 22 e 23 disponibile"
        />
        <Input
          type="date"
          k="effDate"
          label="Data intervento o delibera di efficientamento (21)"
        />
      </Card>
      <Card
        title="23 elementi"
        aside={<Source file="All01">Allegato 1</Source>}
      >
        {Object.keys(elements)
          .sort((a, b) => a.localeCompare(b, "it", { numeric: true }))
          .map((k) => {
            const [name, pts, note] = elements[k];
            if (k === "15")
              return (
                <Input
                  key={k}
                  k="baths"
                  step="1"
                  label="15 · Servizi oltre il secondo"
                  disabled={!s.points[14] && !+p.baths}
                  help="Richiede 13 e 14. Ogni servizio in più vale 0,5 punti. Il totale conta come una voce."
                />
              );
            const alt = groups.find((g) => g.includes(k)) || [];
            return (
              <div className="item" key={k}>
                <Check
                  k={k}
                  obj={{ [k]: p.items.includes(k) }}
                  disabled={k === "14" && !s.points[13] && !p.items.includes(k)}
                  on={(v) => {
                    const items = v
                      ? [...p.items.filter((id) => !alt.includes(id)), k]
                      : p.items.filter(
                          (id) => id !== k && !(k === "13" && id === "14"),
                        );
                    patch(
                      !v && ["13", "14"].includes(k)
                        ? { items, baths: 0 }
                        : { items },
                    );
                  }}
                  label={k + " · " + name}
                  help={
                    s.excluded[k]
                      ? "Escluso · " + s.excluded[k]
                      : k === "14"
                        ? "Richiede il servizio completo (13) e un secondo con almeno lavabo e WC."
                        : note
                  }
                />
                <b>{s.excluded[k] ? 0 : fmt(pts, 1)}</b>
              </div>
            );
          })}
        <Alerts codes={s.errors} />
        <Rules ids="PUN ATT-02" />
      </Card>
      <Link primary to="variazioni">
        Verifica maggiorazioni e riduzioni
      </Link>
    </Page>
  );
}
export function Changes() {
  const { p, patch, r } = useApp(),
    q = (p.type === "4+4" ? r.rows[0] : r.current).q;
  const change = (k) => {
    const limit = k === "d" ? Math.max(0, energy(p)) : K.bonus[k];
    return (
      <Input
        k={k}
        label={k + ") " + bonuses[k]}
        unit="%"
        max={limit}
        options={
          !p.opts.partial && !"bce".includes(k)
            ? [
                [0, "Non applicare"],
                ...(limit ? [[limit, "+" + fmt(limit) + "%"]] : []),
              ]
            : null
        }
        help={limit ? "Fino a " + fmt(limit) + "%" : null}
      />
    );
  };
  return (
    <Page
      title="Maggiorazioni e riduzioni"
      sub="Seleziona solo le condizioni presenti e comprovabili. Le percentuali si sommano."
    >
      <Card
        title="Variazione applicata"
        aside={<strong>{pct(q.delta)}</strong>}
      >
        <Certificate />
        <Check
          k="documented"
          label="Motivazioni in contratto, fatture e fotografie richieste disponibili (c, e, j e riduzione minimi)"
        />
        <Alerts
          codes={[
            ...q.errors,
            ...q.warnings.filter((w) =>
              ["W-APE-ASSENTE", "W-CERT-BILATERALE"].includes(w),
            ),
          ]}
        />
      </Card>
      <Card title="Edificio e lavori">
        <Grid>
          {change("b")}
          <Input
            type="date"
            k="built"
            label="Fine costruzione · entro 8 anni"
          />
          {change("c")}
          <Input
            type="date"
            k="works"
            label="Lavori conclusi · entro 10 anni"
          />
          <Input
            k="costC"
            label="Spesa documentata"
            unit="€"
            help={
              "Superiore a 24 basi mensili. Per il " +
              q.type +
              " · " +
              (q.base == null ? "scegli la zona" : euro(D24(q.base)))
            }
          />
          <Input
            k="ape"
            label="Classe APE"
            options={Object.keys(K.energia)}
            on={(ape) => patch({ ape, d: 0 })}
          />
        </Grid>
        <Check
          k="study"
          label="Lavori condominiali in corso e studio di fattibilità approvato"
          on={(study) => patch({ study, d: 0 })}
        />
        {p.study && (
          <Input
            k="future"
            label="Classe finale documentata"
            options={[
              ["", "Scegli classe"],
              ...Object.keys(K.energia).filter((k) => k !== "Assente"),
            ]}
            on={(future) => patch({ future, d: 0 })}
          />
        )}
        {energy(p) > 0 ? (
          change("d")
        ) : (
          <p>
            d) Classe energetica · {pct(q.vals?.d ?? energy(p))} obbligatorio
          </p>
        )}
        <Rules ids="MAG-B MAG-C MAG-D APE" />
      </Card>
      <Card title="Arredi e clausole">
        <Grid>
          {change("e")}
          <Input k="costE" label="Spesa arredo · almeno 5.000 €" unit="€" />
          <Input type="date" k="bought" label="Acquisto · entro 5 anni" />
          <Input k="deposit" label="Deposito in mensilità" max={3} />
        </Grid>
        <Check k="guarantee" label="Fideiussione o altra garanzia richiesta" />
        <Grid>
          {["f", "g", "h", "i", "j"].map((k) => (
            <div key={k}>{change(k)}</div>
          ))}
        </Grid>
        <p>
          Con g inserisci la clausola di recesso libero. Per h occorre l’
          <Source file="All11">elenco arredi firmato</Source>. Per i servono
          cucina completa, frigorifero e lavatrice. La lettera j richiede almeno
          8 punti e 9 elementi.
        </p>
        <Rules ids="MAG-E MAG-F MAG-G MAG-H MAG-I MAG-J MAG-X CON-03" />
      </Card>
      <Card title="Riduzione dei minimi">
        <Grid>
          <Input
            k="reason"
            label="Motivazione in contratto"
            options={[
              ["", "Nessuna"],
              "Edificio particolarmente degradato",
              "Parenti o affini entro il terzo grado",
              "Contratto predisposto da A.S.LO.",
            ]}
          />
          <Input
            k="reduction"
            label="Riduzione fino al 10%"
            max={10}
            disabled={!p.reason}
            unit="%"
          />
        </Grid>
        <Rules ids="VAL-05" />
      </Card>
      <Link primary to="canoni">
        Calcola i canoni
      </Link>
    </Page>
  );
}
function D24(n) {
  return round(D(n).times(K.mesiC));
}
