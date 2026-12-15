# F03 — Anomalie e correzioni proposte

Oggetto del collaudo: ramo `codex/f02-applicazione`, commit `772c438`, pull request #2.
Data del collaudo: 15/12/2026. Il codice applicativo non è stato modificato.

## Scala di gravità

| Gravità | Significato |
|---|---|
| **BLOCCANTE** | Impedisce l'uso o produce in modo ordinario risultati giuridicamente o economicamente errati. Il merge va rinviato. |
| **GRAVE** | Un requisito F01 non è soddisfatto e l'utente può essere indotto in errore, anche se esiste una mitigazione. Va corretto prima della pubblicazione o va resa inoffensiva la funzione. |
| **MEDIA** | Il requisito è soddisfatto solo in parte, oppure ci sono effetti su prestazioni o usabilità. Il merge è possibile, con correzione pianificata. |
| **LIEVE** | Casi limite, formattazione o completezza documentale. Non incide sui calcoli ordinari. |
| **INFO** | Osservazione, oppure limite già dichiarato da Codex. Nessuna correzione obbligatoria. |

## Riepilogo

| ID | Gravità | Area | Titolo | Verifica |
|---|---|---|---|---|
| A-01 | **GRAVE** | Cartografia | Georeferenziazione della carta con scarti di 80–120 m, contro i 5 m richiesti | ESEGUITA |
| A-02 | INFO | Cartografia | I 22 punti di prova delle zone non verificano la precisione | ESEGUITA (revisione) |
| A-03 | INFO | Ambiente | Le prove gireranno su Node 24; il collaudo è stato eseguito con Node 22 | ESEGUITA |
| A-04 | LIEVE | Ambito | Un 4+4 libero stipulato prima del 2025 risulta "fuori ambito" | ESEGUITA |
| A-05 | LIEVE | Scadenze | Con decorrenza 29/02 la scadenza cade un giorno prima | ESEGUITA |
| A-06 | LIEVE | Punteggio | Gli elementi 14 e 15 non verificano la presenza di 13 e 14 | ESEGUITA |
| A-07 | LIEVE | PWA | Manca un'icona *maskable* nel manifest | ESEGUITA |
| A-08 | LIEVE | Accessibilità | Collegamenti alti 15–21 px negli elenchi; accessibilità non provata con tecnologie assistive | ESEGUITA (parziale) |
| A-09 | LIEVE | Fonti | URL ufficiale presente solo per 18 delle 77 fonti; 6 URL malformati | ESEGUITA |
| A-10 | LIEVE | Esportazioni | Formattazione numerica del PDF e dello XLSX non uniforme | ESEGUITA |
| A-11 | LIEVE | Fiscalità | I "primi 4 anni" della detrazione per i giovani sono contati per anno solare | ESEGUITA + DOCUMENTALE |
| A-12 | MEDIA | Offline | Al primo accesso vengono scaricati 36 MB senza avviso | ESEGUITA |
| A-13 | INFO | Pages | L'attivazione di Pages da GitHub Actions non è verificabile dal collaudo | DOCUMENTALE |
| A-14 | LIEVE | Fiscalità | IRPEF sulla rendita dei mesi sfitti non modellata | DOCUMENTALE |

Totale: **0 bloccanti, 1 grave, 1 media, 9 lievi, 3 informative.**

---

## A-01 — GRAVE — Georeferenziazione della carta delle zone

**Fatto.**

- I poligoni GeoJSON ricalcano fedelmente le campiture rosse e blu della carta raster (sovrapposizione visiva: `prove_indipendenti/evidenze/poligoni_su_carta_accordo.jpg`).
- La trasformazione da pixel a coordinate si basa però su 10 punti di controllo, tutti nel centro-nord e a est (Boselli, Dante, Guglielmone, Corso Torino, circonvallazione). Le zone ovest (Abbadia, ospedale, San Maurizio), sud (Tabona, Borgo Nuovo) e sud-est non ne hanno.
- Con punti indipendenti geocodificati da OpenStreetMap/Nominatim e riportati sulla carta (`evidenze/georeferenziazione_punti_indipendenti.jpg`), gli scarti stimati visivamente sono di **80–120 m**, quasi sempre verso est:

| Punto | Scarto stimato |
|---|---|
| Cimitero | ~100 m |
| Piazza d'Armi | ~85 m |
| Centro commerciale Le Due Valli | ~100 m |
| Piazza Vittorio Veneto, Piazza Cavour, Piazza San Donato | 100–150 m dalla posizione cartografica |

- **Caso concreto.** L'ospedale E. Agnelli (via Brigata Cagliari 39) è in Area 2 secondo la descrizione F01 §3 e la carta. L'app restituisce "Area indicativa 1, circa 107 m dal confine colorato", senza `W-ZONA-CONFINE`. Il pallino del GPS viene disegnato sul campo di Piazza d'Armi, in rosso.
- Codex dichiara un RMSE di 17,96 m (30,82 m in validazione incrociata) calcolato sugli stessi punti di controllo. F01 §3 richiede RMSE ≤ 5 m e la doppia verifica umana: **non soddisfatti**.

**Mitigazioni presenti.**

- Il canone dipende solo dalla zona scelta a mano ("Solo la tua selezione determina il canone").
- In assenza di scelta si usa l'Area 3 (valori più bassi) con `W-ZONA`.
- La carta è dichiarata "indicativa" (Q-05).

Per questo l'anomalia non è bloccante.

**Rischio.** Chi usa il GPS o le coordinate vede una zona indicativa e un pallino sulla carta entrambi spostati. Può quindi scegliere l'area con valori più alti. La differenza di massimo tra Area 1 e Area 2 è di 0,50 €/m², circa 40 €/mese per 80 m². La parte di canone oltre il massimo è nulla (R-VAL-07) e mette a rischio le agevolazioni.

**Correzione proposta.**

1. Rigeoreferenziare con almeno 20 punti distribuiti su tutto il territorio colorato: Abbadia, ospedale, San Maurizio, Tabona, Borgo Nuovo, San Lazzaro, Riva, Gerbido. Usare una trasformazione polinomiale di 2° grado o a tratti, e pubblicare RMSE e LOO per settore.
2. Affiancare ai 22 punti attuali un insieme di prova indipendente: incroci OSM non usati come controllo, con la zona attesa letta sulla carta.
3. Finché RMSE ≤ 5 m non è dimostrato, alzare la soglia di `W-ZONA-CONFINE` almeno all'errore massimo stimato (150 m), oppure non mostrare "Area indicativa N" e posizionare il pallino solo come aiuto visivo, con l'avviso "verificare sulla carta".
4. Doppia verifica umana dei confini, come previsto da F01.

## A-02 — INFO — Prove delle zone non indipendenti

I 22 punti di `test/zone.json` sono coppie pixel/coordinate prodotte con la stessa trasformazione usata dall'app. Le prove `Mappa · x,y` verificano quindi la coerenza interna (punto nel poligono, distanza, proposta prudente), non la precisione geografica. Vedi A-01, punto 2.

## A-03 — INFO — Versione di Node

Il README e il workflow usano Node 24. Il collaudo ha ripetuto le prove con Node 22.23, con esito identico (155/155). Il job "verifica" su GitHub (Node 24) risulta *success* sul commit 772c438. Nessuna correzione.

## A-04 — LIEVE — 4+4 libero anteriore al 2025

**Fatto.** `scope()` applica `p.sign < "2025-01-01" → E-FUORI-AMBITO` a tutti i tipi di contratto. Un 4+4 a canone libero firmato il 31/12/2024 risulta "Da completare" (prova `IND-AMB-02`). R-AMB-02 riguarda però solo l'Accordo territoriale, quindi i concordati.

**Correzione.** Applicare la data minima solo ai tipi concordati, oppure trasformarla in un avviso per il 4+4.

## A-05 — LIEVE — Scadenza con decorrenza il 29 febbraio

**Fatto.** Per un 3+2 con decorrenza 29/02/2028 l'app calcola la prima scadenza al 27/02/2031 (prova `IND-DAT-08`):

- `months()` porta l'anniversario al 28/02/2031;
- poi sottrae un giorno.

L'annualità iniziata il 29/02 termina il 28/02 (art. 2963 c.c., ultimo giorno del mese). A cascata si spostano di un giorno anche:

- il termine di disdetta;
- l'RLI di proroga.

Tutti i casi F01 (TC-DAT-01…10) sono corretti.

**Correzione.** Calcolare la scadenza come `days(months(start + 1 giorno, n×12), −1)`, oppure gestire a parte il caso del giorno 29/02. Aggiungere il caso di prova.

## A-06 — LIEVE — Elementi 14 e 15 senza i presupposti

**Fatto.** `score()` assegna:

- 1 punto all'elemento 14 (doppi servizi) senza verificare la presenza di 13;
- 0,5 punti per ogni servizio oltre il secondo (elemento 15, campo `baths`) senza verificare che 14 sia selezionato.

Con `baths = 2` e nessun altro elemento risultano P = 1 e N = 1 (`IND-PUN-07`). L'aiuto dell'interfaccia ("servizi oltre il secondo") riduce il rischio.

**Correzione.** Emettere `E-ALT-ELEM` o un avviso se 15 > 0 senza 14, oppure 14 senza 13. In alternativa, impostare automaticamente 13 e 14.

## A-07 — LIEVE — Icona maskable

**Fatto.** Il manifest ha icone 192 e 512 senza `purpose: "maskable"` (`IND-PWA-02`). L'installabilità non è compromessa, ma su Android l'icona viene ritagliata o mostrata su fondo bianco.

**Correzione.** Aggiungere un'icona 512 con area di sicurezza e `"purpose": "maskable"`.

## A-08 — LIEVE — Aree di tocco e accessibilità

**Fatto.**

- Sono stati controllati automaticamente 13 schermi a 412 px:
  - nessuno scorrimento orizzontale;
  - tutti i campi hanno un'etichetta accessibile;
  - le caselle di spunta (19 px) hanno un'etichetta cliccabile alta almeno 24 px.
- Restano collegamenti alti 15–21 px negli elenchi di *Regole e fonti* (circa 100) e *Documenti* (circa 12), e nell'intestazione.
- Il criterio 2.5.8 è WCAG 2.2; F01 richiede WCAG 2.1 AA, dove le dimensioni dei bersagli sono solo AAA. Il punto riguarda quindi l'usabilità, non la conformità.
- Non sono stati eseguiti (DOCUMENTALE):
  - prove con lettore di schermo (TalkBack, VoiceOver);
  - misura sistematica del contrasto;
  - navigazione da tastiera completa.
- Nel confronto su telefono la tabella scorre dentro il proprio riquadro e alcune intestazioni vanno a capo a metà parola ("competenz-a").

**Correzione.** Applicare `padding-block` ≥ 4 px agli elenchi di collegamenti e `hyphens: auto` alle intestazioni. Eseguire un audit con axe e TalkBack prima del rilascio.

## A-09 — LIEVE — URL ufficiali delle fonti

**Fatto.** In `src/data/fonti.json`:

- 18 fonti su 77 hanno un URL valido;
- 53 hanno `url: ""`;
- 6 contengono frammenti troncati, per esempio `anno=2024)`, generati da `scripts/fonti.py`. L'app non li mostra, perché richiede `https:`.

F-12 chiede il collegamento ai PDF (presente per 77/77, con SHA-256 verificato) e agli URL ufficiali.

**Correzione.** Correggere l'estrazione in `scripts/fonti.py`, che tronca alla parentesi, e ricavare gli URL dalle sezioni di `FONTI_NORMATIVE.md`.

## A-10 — LIEVE — Formattazione delle esportazioni

**Fatto.**

- **PDF.** Gli importi interi compaiono senza decimali ("201", "0", "650") e nessun importo riporta il simbolo €. L'unità è indicata solo nel nome della riga.
- **XLSX.** Le celle sono numeriche, quindi corrette per il calcolo, ma senza formato numerico o valuta né larghezza adattata alle tabelle annuali.

I contenuti sono corretti e coincidono con TC-RED-01 (`IND-EXP-03/04`).

**Correzione.** Formattare tutti gli importi con 2 decimali ed €. Nell'XLSX, aggiungere uno stile `numFmt` `#,##0.00 "€"` e percentuali.

## A-11 — LIEVE — Detrazione giovani: "primi quattro anni"

**Fatto.** `deduction()` riconosce la detrazione per i giovani quando `anno − anno di decorrenza < 4`. Con decorrenza a luglio vengono quindi coperti 4 periodi d'imposta (circa 3,5 anni di contratto). L'età è incrementata per anno solare.

Il TUIR art. 16 c. 1-ter parla di "primi quattro anni di durata contrattuale". La lettura per periodi d'imposta è plausibile ma non è documentata nell'app (DOCUMENTALE).

**Correzione.** Esplicitare l'interpretazione nell'interfaccia e nelle questioni aperte, oppure frazionare il quinto anno per mesi residui.

## A-12 — MEDIA — Precache di 36 MB al primo accesso

**Fatto.** Il service worker scarica all'installazione 102 risorse (36 MB). Di queste, 29 MB sono i PDF di `FONTI/`. Lo scaricamento è automatico alla prima visita, anche su rete mobile, senza avviso né scelta. Il funzionamento offline è verificato (`IND-OFF-01..03`, E2E). Il bundle principale è di 774 kB (avviso di Vite).

**Correzione.**

1. Mettere in precache solo l'interfaccia, i dati e i PDF essenziali (All. 0, 1, 3, 8). Scaricare le altre fonti alla prima apertura, oppure su richiesta con un pulsante "Rendi disponibili offline tutte le fonti (29 MB)".
2. Dividere il bundle (jsPDF, Leaflet) con import dinamici.

## A-13 — INFO — Pubblicazione su GitHub Pages

Il workflow è corretto:

- verifica su PR e su `main`;
- artefatto e deploy solo da `main`;
- permessi `pages: write` e `id-token: write` limitati al job di pubblicazione;
- `base: "./"` compatibile con `/PINEROLO_AFFITTI/`.

L'impostazione *Settings → Pages → Source: GitHub Actions* non è leggibile con le credenziali del collaudo (API Pages negata dal proxy). Va attivata dal proprietario prima del primo deploy. DOCUMENTALE.

## A-14 — LIEVE — Mesi sfitti e IRPEF

**Fatto.** Nei mesi sfitti l'app applica IMU (1,02% o 1,06%) ma nessuna imposta sul reddito. Per gli immobili non locati, l'IMU sostituisce l'IRPEF fondiaria (art. 9 c. 9 D.Lgs. 23/2011). Fanno eccezione le abitazioni non locate nello stesso comune dell'abitazione principale, tassate sul 50% della rendita (art. 1 c. 717 L. 147/2013). L'effetto è modesto e la regola non è nelle 105 regole F01. DOCUMENTALE.

**Correzione.** Aggiungere una nota nella redditività o un'opzione per il caso specifico.

---

## Errori del collaudo stesso (per trasparenza)

Alcune prime aspettative delle sonde indipendenti erano errate e sono state corrette dopo un controllo a mano. Non sono anomalie dell'app:

- il riferimento in virgola mobile del confronto casuale (1.771 difformità apparenti) è stato sostituito con aritmetica intera: 0 difformità;
- `IND-IMU-07/08`: conteggio dei mesi di residenza;
- `IND-DAT-10/14`: il 4/10/2025 cade di sabato, il 2 giugno è festa nazionale.
