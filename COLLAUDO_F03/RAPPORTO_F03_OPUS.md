# F03 — Rapporto di collaudo integrale

| | |
|---|---|
| Applicazione | PWA "Pinerolo Affitti", consegna Codex F02 |
| Ramo e commit | `codex/f02-applicazione` · `772c4384156d4653856411dae00aaac89b9c33a7` |
| Pull request | #2 (aperta, non unita; stato *clean*) |
| Riferimenti | Specifica F01 e fonti originali in `DOCUMENTAZIONE/` e `FONTI/` (commit `20f8fe3` su `main`) |
| Data | 15/12/2026 |
| Vincoli rispettati | Nessuna modifica al codice applicativo; nessun merge |

## 1. Verdetto

# APPROVABILE CON RISERVE

**Il motore normativo e di calcolo è corretto.**

- Le 155 prove di Codex sono state ripetute: tutte superate.
- 20.000 pratiche casuali sono state confrontate con un motore di riferimento indipendente: 0 difformità.
- 77 sonde mirate sono state eseguite: 75 superate, 2 casi limite lievi.
- Formule, tabelle, maggiorazioni, incompatibilità, cedolare, IMU, detrazioni, redditività e 12.288 combinazioni coincidono con F01.
- Le 25 questioni aperte sono gestite, 18 con alternative selezionabili.
- Il funzionamento offline, il salvataggio locale e le esportazioni sono stati verificati nel browser.

**La riserva principale riguarda la cartografia (A-01, GRAVE).**

- La digitalizzazione delle campiture è fedele, ma la georeferenziazione ha scarti stimati di 80–120 m nelle zone lontane dai punti di controllo. F01 chiede ≤ 5 m.
- La posizione GPS o per coordinate può quindi indicare una zona sbagliata senza avviso di confine. Esempio: l'ospedale risulta in Area 1 invece che in Area 2.
- Non è bloccante, perché il canone dipende solo dalla zona scelta a mano e in assenza di scelta si applica l'Area 3 prudente.

**Condizioni per l'approvazione definitiva:**

1. **Prima della pubblicazione su Pages**, correggere A-01 o renderla inoffensiva. Basta una delle due:
   - rigeoreferenziazione con RMSE ≤ 5 m su punti distribuiti e doppia verifica umana;
   - nel frattempo, rimozione dell'"Area indicativa" da GPS e coordinate, oppure soglia di confine portata ad almeno 150 m.
2. Pianificare A-12 (36 MB scaricati al primo accesso) e le anomalie lievi A-04…A-11.
3. Attivare *Settings → Pages → Source: GitHub Actions* (A-13).

Il dettaglio delle 14 anomalie (0 bloccanti, 1 grave, 1 media, 9 lievi, 3 informative) è in `ANOMALIE_E_CORREZIONI.md`.

## 2. Verifiche eseguite e verifiche documentali

Ogni riga di `ESITI_TEST.tsv` e di `MATRICE_VERIFICA_REQUISITI.tsv` indica la modalità.

- **ESEGUITA**: prova automatica o manuale svolta in questo collaudo, con esito osservato.
- **DOCUMENTALE**: esame del codice, del testo o della configurazione senza esecuzione, oppure condizione non riproducibile nell'ambiente del collaudo.

### 2.1 Eseguite

| Blocco | Contenuto | Esito |
|---|---|---|
| Prove Codex (Node) | `npm test`: 155 prove, cioè 125 casi F01 (TC-*), 22 punti cartografici, matrice completa, SHA-256 delle 77 fonti, 33 uffici, importazione e validazione | **155/155** |
| Prove Codex (browser) | `npm run e2e`: 2 scenari × 2 profili (PC 1366×900, Android simulato 390×844) | **4/4** |
| Build | `npm ci`, `npm run build`: 102 risorse offline, hash `924324a9e5b9ecc6` | riuscita (avvisi non bloccanti) |
| CI GitHub | Job "verifica" (Node 24) su 772c438 *success*; "pubblica" *skipped* su PR, come previsto | conforme |
| Fedeltà delle prove Codex | I 49 importi e date attesi di `CASI_TEST.md` sono presenti nelle asserzioni senza tolleranze | 49/49 |
| Confronto casuale | 20.000 pratiche (superfici, mansarde, aree scoperte, 16 elementi, 3 zone, 4 durate, 5 classi APE) contro un motore scritto dalla specifica con aritmetica intera | **0 difformità** |
| Sonde mirate | 77 casi limite: acconti, cedolare, IMU per mese e pertinenze, detrazioni, soglie di superficie, punteggio, incompatibilità, ambito, date e festività, pareggio | 75 PASS, 2 FAIL lievi (A-04, A-05) |
| Interpretazioni alternative | 9 prove sulle opzioni non coperte da Codex (Q-06 base, Q-08 e+h, Q-10, Q-16, Q-17, Q-24) | 9/9 |
| Browser su smartphone | Pixel 7 emulato (412×915): manifest, service worker, cache, offline, 13 sezioni, etichette, scorrimento, aree di tocco, PDF e XLSX, rete verso terzi | 13 PASS, 2 FAIL lievi (A-07, A-08) |
| Esportazioni | PDF di 13 pagine letto con `pdftotext`; XLSX di 9 fogli aperto con `openpyxl`; valori uguali a TC-RED-01 | corrette (formattazione: A-10) |
| Cartografia | Poligoni sovrapposti alla carta; 10 controlli Codex sulla carta; 9 punti indipendenti geocodificati | digitalizzazione corretta; georeferenziazione **non conforme** (A-01) |
| Privacy | Navigazione di 13 sezioni: nessuna richiesta verso terzi senza consenso | conforme |
| Moduli e fonti | 13 collegamenti a moduli e allegati risolti; URL ufficiali nel catalogo | 13/13; URL 18/77 (A-09) |
| Festività | 4 ottobre festivo dal 2026: L. 8/10/2025 n. 151, GU 236 del 10/10/2025, in vigore 01/01/2026 | Codex corretto (integrazione non presente in F01) |

Totale in `ESITI_TEST.tsv`: **277 righe, di cui 269 PASS, 7 FAIL (tutti già classificati come anomalie) e 1 INFO.**

### 2.2 Solo documentali o non eseguite

- **Dispositivi reali.** Nessuna installazione su Android o iOS, nessun GPS reale, nessuna prova di prestazioni su rete mobile. L'installabilità è dedotta dai criteri verificati: manifest, service worker attivo, HTTPS su Pages, icone raggiungibili.
- **Accessibilità.** Nessuna prova con lettore di schermo, nessuna misura del contrasto, nessuna navigazione completa da tastiera.
- **GitHub Pages.** L'impostazione della sorgente non è leggibile via API dal collaudo e il sito non è ancora pubblicato. Il deploy parte solo da `main`.
- **Regole informative.** 23 regole su 105 non hanno calcolo: forma scritta, nullità, sanzioni APE e registrazione, ISEE, irrilevanza della residenza del locatore, eccetera. È stata verificata la loro presenza nella sezione *Regole e fonti* e, dove previsto, negli avvisi.
- **Questioni aperte informative.** Q-03, Q-13, Q-19 e Q-23 sono state verificate sul testo e sugli avvisi.
- **Orari degli uffici.** Riportati da `ELENCO_UFFICI.json` con lo stato di verifica. Non sono stati riscontrati sul campo.
- **Interpretazione dei "primi quattro anni".** Vedi A-11.

## 3. Esito per area di controllo

| Area richiesta | Esito | Evidenze principali |
|---|---|---|
| Requisiti funzionali F-01…F-14 e non funzionali | 16 conformi, 9 con riserva, 1 non conforme (F-02) | `MATRICE_VERIFICA_REQUISITI.tsv`, righe F-* e NF-* |
| 105 regole normative | 99 conformi, 5 con riserva (R-AMB-02, R-PUN-01, R-DUR-01, R-DUR-03, R-DET-03), 1 non conforme (R-ZON-02) | righe R-*; 82 eseguite, 23 documentali |
| Formule matematiche | Conformi | IND-FUZZ-01; TC-SUP, TC-CAN, TC-CED, TC-IMU, TC-DET, TC-RED. Arrotondamento a ogni passaggio con decimal.js, half-up (Q-14) |
| 12.288 combinazioni | Conformi | Prova Codex: 12.288 chiavi, 6.144 ammissibili; minimo e massimo verificati per 18.432 coppie combinazione × zona; riga libera |
| Maggiorazioni, riduzioni, incompatibilità | Conformi | h+i, b con d positiva, j fuori subfascia 1, soglia c (> 24 canoni base, limite escluso), anni di b, c ed e, misura fissa, riduzione ≤ 10% con certificazione bilaterale, d = −5% automatico |
| Cedolare, IMU, redditività | Conformi | 10%/21%; base minima rendita × 1,05; acconti 51,65/257,52, 40/60 e 50/50 ISA; IMU 0,48% × 75% solo con attestazione, sostitutiva e residenza (Q-15), mese con più di metà dei giorni, pertinenze e ulteriori, 1,06% a disposizione; VAN, TIR, pareggio |
| Residenza, attestazioni, obblighi, scadenze | Conformi con riserva | Residenza a mesi; attestazione bilaterale; RLI +30 con slittamento, comunicazione +60 senza slittamento, residenza +30, proroghe e rinnovi, disdetta −6 mesi con fine mese; caso 29/02 (A-05) |
| 25 questioni aperte | 24 conformi, 1 con riserva (Q-05) | Righe Q-*; 18 alternative in `p.opts` |
| Cartografia e zone | **Non conforme** | A-01 |
| Uffici e modulistica | Conformi | 33 uffici con chiamata, e-mail, navigazione e stato degli orari; tessere OSM su consenso; 10 moduli PDF; liste di controllo per fase |
| Interfaccia e smartphone | Conforme con riserva | Nessuno scorrimento orizzontale a 412 px; percorso guidato; aree di tocco degli elenchi (A-08) |
| Esportazioni PDF ed Excel | Conformi con riserva | Contenuti corretti; formattazione (A-10) |
| Salvataggio locale e offline | Conformi con riserva | IndexedDB, validazione dell'importazione JSON, ricarica offline, fonti PDF offline; precache di 36 MB (A-12) |
| Installabilità PWA e Pages | Conforme con riserva | Manifest e service worker conformi; icona *maskable* assente (A-07); sorgente Pages da attivare (A-13) |

## 4. Osservazioni positive

- Il motore è separato dall'interfaccia (`model.js`, `finance.js`, `dates.js`), deterministico, con decimal.js. I parametri sono in `parametri.json`, che coincide con F01 voce per voce.
- Le scelte prudenti di F01 sono quelle predefinite e ogni interpretazione alternativa è attivabile ed esportata nel riepilogo ("Alternative Q").
- I canoni eccedenti o sotto il minimo sono esclusi dal confronto e dalla bozza dell'All. 8.
- I dati restano sul dispositivo. L'importazione JSON è validata campo per campo; il file malevolo provato da Codex viene respinto.
- Codex ha integrato correttamente la festività del 4 ottobre (L. 151/2025), assente in F01.
- Codex dichiara apertamente i limiti della cartografia nel proprio rapporto e nell'interfaccia.

## 5. Ambiente di collaudo

- Container Linux, Node v22.23.5, npm, Chromium e Playwright preinstallati, Python 3.13 con Pillow e openpyxl, `pdftotext`.
- Il checkout separato (*worktree*) al commit 772c438 è stato usato in sola lettura; `npm ci` e la build sono stati eseguiti nella cartella di lavoro.
- Server statico `scripts/serve.js` sul prefisso `/PINEROLO_AFFITTI/`.
- Rete: Nominatim (OpenStreetMap) usato solo per geocodificare 10 luoghi pubblici di Pinerolo; nessun dato di pratiche inviato.

## 6. Riproducibilità

Gli script delle prove indipendenti sono in `prove_indipendenti/`. Vanno copiati in una cartella di secondo livello di un checkout di `codex/f02-applicazione` (per esempio `COLLAUDO_F03/prove_indipendenti/`), perché importano `../../src/*.js`.

| Script | Contenuto |
|---|---|
| `fuzz.mjs` | Confronto casuale (`node fuzz.mjs`) |
| `probes.mjs` | 77 sonde (scrive `probes.tsv`) |
| `opts.mjs` | 9 prove sulle alternative |
| `browser.cjs`, `net.cjs`, `tiny.cjs` | Prove nel browser. Richiedono `npm run build` e `node scripts/serve.js` attivo; `OUT` indica la cartella di uscita, con le sottocartelle `shots/` ed `exports/` già create |
| `px.mjs`, `mark.mjs` e `punti_nominatim.tsv` | Proiezione dei poligoni e dei punti indipendenti sulla carta |
| `evidenze/` | Immagini citate in A-01 e due schermate da smartphone |

## 7. Documenti consegnati

| File | Contenuto |
|---|---|
| `RAPPORTO_F03_OPUS.md` | Questo rapporto |
| `MATRICE_VERIFICA_REQUISITI.tsv` | 170 righe: 105 regole, 26 requisiti, 25 questioni, 14 punti di controllo; implementazione, prove, modalità, esito, anomalia |
| `ESITI_TEST.tsv` | 277 righe: 155 prove Codex, 4 e2e, build, 2 job CI, 115 prove indipendenti |
| `ANOMALIE_E_CORREZIONI.md` | 14 anomalie classificate con le correzioni proposte |

I documenti sono nella cartella `COLLAUDO_F03/`, fuori da `DOCUMENTAZIONE/`. Così la build, che copia `DOCUMENTAZIONE/` nella cache offline, non cambia.
