import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed, Plus, Trash2 } from "lucide-react";
import { zones } from "./model.js";
import { locate, toWorld } from "./geo.js";
import { Card, Input, Grid, Rules, Link, Source, useApp } from "./ui.jsx";
export function Zone() {
  const { p, patch, geo, advanced } = useApp();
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
    const observer = new ResizeObserver(() => m.invalidateSize());
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      m.remove();
    };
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
      <div
        className="map"
        ref={ref}
        aria-label="Mappa indicativa. Puoi usare le coordinate in alternativa."
      />
      <p className="alert">
        I confini digitalizzati e il punto sulla carta sono indicativi. Nel
        collaudo sono stati stimati scarti di 80–120 m. Per prudenza considera
        un margine di circa 150 m. Se hai dubbi, lascia la zona vuota e chiedi
        conferma al Comune o a un’associazione firmataria.
      </p>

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
        zona resta quella scelta a mano.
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

      <small>
        Cartografia comunale · © contributori OpenStreetMap (ODbL) ·{" "}
        <a href="https://github.com/openpolis/geojson-italy">
          ISTAT 2026 via geojson-italy (CC BY)
        </a>{" "}
        ·{" "}
        <a href="./zone.geojson" download>
          GeoJSON
        </a>
      </small>
      <Link to="uffici">Chiedi conferma al Comune o ai firmatari</Link>
      {advanced && <Rules ids="ZON" />}
    </Card>
  );
}
export function PropertyDetails() {
  const { p, patch, r, advanced } = useApp();
  return (
    <Card title="Catasto e proprietà">
      {" "}
      <Grid>
        <Input
          k="category"
          label="Categoria abitazione"
          options={Array.from({ length: 11 }, (_, i) => "A/" + (i + 1))}
        />
        <Input
          k="rent"
          label="Rendita catastale dell’abitazione"
          unit="€"
          help="Nella visura catastale, alla voce Rendita. Inserisci l’importo originale, senza rivalutarlo."
        />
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
      {advanced && <Rules ids="IMU-01 IMU-03 CED-13" />}
    </Card>
  );
}
