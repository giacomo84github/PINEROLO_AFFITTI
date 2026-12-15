# F05 — Verifica finale delle correzioni F04

| | |
|---|---|
| Commit candidato | `482bd213eaf39e43c7135079f52edfa3b24a7068`, ramo `codex/f02-applicazione` |
| Codice applicativo F04 | `1770dec`; il commit `482bd21` aggiunge solo `RAPPORTO_F04.md` ed `ESITI_F04.tsv` |
| Pull request | #2: aperta, non unita, stato *clean* |
| Base del confronto | Collaudo F03 (`COLLAUDO_F03/`, commit `67023df`) sul codice `772c438` |
| Data | 15/12/2026 |
| Vincoli | Nessuna modifica al codice, nessun merge. L'analisi normativa F01 non è stata ripetuta |
| Variazione di specifica autorizzata | La carta è solo indicativa e la zona si sceglie esclusivamente a mano. Il requisito di precisione di 5 m decade |

## 1. Verdetto definitivo

# APPROVABILE

**Tutte le 14 anomalie F03 sono risolte o chiuse.**

- A-01 è chiusa per effetto della variazione di specifica autorizzata, e l'app la rispetta.
- Non sono emerse regressioni.
- Calcoli, combinazioni, superfici, percentuali, incompatibilità, cedolare, IMU, residenza e scadenze sono corretti.
- Sono corretti anche il download separato delle fonti, l'offline, l'interfaccia Android e le esportazioni.

**Restano solo residui lievi o informativi (§4), nessuno dei quali blocca il merge.**

L'unico impedimento alla **pubblicazione** è operativo, non del codice: GitHub Pages non è ancora attivato nel repository (`has_pages = false`). Dopo il merge, il proprietario deve selezionare *Settings → Pages → Source: GitHub Actions* (§5).

## 2. Anomalie F03: esito della verifica

| ID | Gravità F03 | Esito F05 | Verifica eseguita in F05 |
|---|---|---|---|
| A-01 | Grave | **Chiusa** (specifica modificata) | `geo.js` non classifica più: restituisce solo le coordinate grafiche del punto. L'unico punto che imposta la zona sono i tre pulsanti. Senza zona, ogni concordato dà `E-ZONA` e lo stato "Zona da scegliere", senza importi, proiezione né bozza, anche con un canone offerto; il 4+4 resta calcolato. Nel browser, GPS simulato all'ospedale, coordinate e tocco sulla carta spostano solo il punto; non compaiono "Area indicativa" né distanze dal confine. La scelta manuale è visibile (bordo e sfondo) e annullabile. Un avviso dichiara scarti fino a 150 m. Prove F05-ZON-01..05 e F05-ZON-UI-01..05. |
| A-02 | Info | **Risolta** | I 9 punti indipendenti sono in `test/punti_nominatim.tsv`. Il classificatore storico è confinato in `test/geo-f02.js` e non è usato dall'app (verificato con grep su `src/`). |
| A-03 | Info | **Chiusa** | 168/168 anche con Node 22.23.5. Il job CI "verifica" (Node 24) è *success* su 482bd21 (run 49673904579). |
| A-04 | Lieve | **Risolta** | La data minima dell'Accordo si applica solo ai concordati: un 4+4 del 31/12/2024 è ammesso, un 3+2 della stessa data è fuori ambito. Nel confronto i concordati sono esclusi e il 4+4 è calcolato. IND-AMB-02, F05-AMB-01..03. |
| A-05 | Lieve | **Risolta** | Nuova funzione `endOfTerm()`, confrontata con un riferimento indipendente (art. 2963 c.c.) su **26.298** combinazioni: tutte le decorrenze dal 2025 al 2032 per le durate di 1, 3, 4, 5, 6, 7, 8, 9 e 12 anni. **0 differenze.** Il 29/02/2028 dà, nel 3+2, disdetta il 28/08/2030, scadenza il 28/02/2031 e RLI il 31/03/2031 (il 30/03 è domenica); nel 4+4, scadenze 28/02/2032 e 28/02/2036. TC-DAT invariati. |
| A-06 | Lieve | **Risolta** | La regola è conforme al testo dell'Allegato 1, riletto sul PDF: la voce 14 vale "di cui almeno uno completo … da sommare al punto 13", la 15 "da sommare ai precedenti punti 13 e 14". La voce 14 senza 13, la 15 senza 14 o un numero di servizi non intero danno `E-SERVIZI` e lo stato "Da correggere". 13 + 14 + due servizi ulteriori danno 2,5 punti e 3 elementi (TC-PUN-13). F05-SRV-01..06. |
| A-07 | Lieve | **Risolta** | Icona `maskable` 512×512 a fondo pieno. Il simbolo è dentro la zona sicura (cerchio di raggio 204,8 px, verificato a vista). Tre icone raggiungibili. |
| A-08 | Lieve | **Risolta** | A 412 px, in 13 sezioni, nessun comando sotto 24 px e nessuno scorrimento orizzontale; tutti i campi hanno un'etichetta. Le prove Codex con axe-core su 2 profili sono superate. Lettore di schermo e telefono reale restano da provare (§4). |
| A-09 | Lieve | **Risolta, con 1 residuo** | 77/77 URL HTTPS su 6 domini istituzionali (comune.pinerolo.to.it, normattiva.it, gazzettaufficiale.it, agenziaentrate.gov.it, finanze.gov.it, www1.finanze.gov.it). Dei 34 indirizzi distinti, controllati via HTTP, **33 rispondono 200 e 1 risponde 404** (R-01). |
| A-10 | Lieve | **Risolta** | PDF di 12 pagine con euro a due decimali e separatore delle migliaia ("6.078,24 €", "201,00 €") e percentuali ("3,41%"). XLSX di 9 fogli con formati `#,##0.00 "€"` e `0.00%`, valori numerici e larghezze di colonna. Gli importi TC-RED-01 sono invariati: 506,52 €, 5.107,54 € e 5.133,84 €. |
| A-11 | Lieve | **Risolta** (interpretazione esplicitata) | Decorrenza 07/2026: quota giovani nei periodi 2026–2029 (600,00 € per 6 mesi nel 2026, 1.200,00 € nel 2029), ordinaria 495,80 € nel 2030, nessuna quota prima della decorrenza. L'interpretazione è dichiarata nell'interfaccia e nelle esportazioni. F05-DET-01/02. |
| A-12 | Media | **Risolta** | Cache di base di **22 risorse e 4.109.488 byte**; navigando le 13 sezioni nessuna richiesta a `FONTI/` o `DOCUMENTAZIONE/`. Download dei gruppi dall'interfaccia, con dimensione indicata (3,0 MB e 29,8 MB) e conferma. Offline, **86/86 documenti** sono serviti dalla cache con SHA-256 identico all'inventario. Ricarica offline e 13 sezioni senza richieste fallite. Dopo la rimozione, il documento offline risponde 503 e l'app resta utilizzabile. Bundle principale sceso da 774 a 386 kB. F05-OFF-01..09. |
| A-13 | Info | **Verificata; azione del proprietario pendente** | Workflow invariato e corretto: verifica su PR, deploy solo da `main`, permessi minimi, `base: "./"`. Repository pubblico, `has_pages = false`. Vedi §5. |
| A-14 | Lieve | **Risolta** (nota esplicitata) | Dodici mesi sfitti: cedolare 0 e IMU presente. La nota sull'IRPEF fondiaria al 50% è riportata nel confronto e nelle esportazioni. F05-SFI-01. |

## 3. Risultati delle prove

| Prova | Modalità | Esito |
|---|---|---|
| `npm ci`, `python3 scripts/fonti.py` | eseguita | riuscite; il catalogo rigenerato è **identico** a quello consegnato (nessuna differenza git) |
| `npm test` (Node 22.23.5) | eseguita | **168/168**: le 155 prove storiche, inclusi i 125 casi F01, 12.288 combinazioni, 6.144 compatibili e 18.432 coppie combinazione–zona, più 13 prove F04 |
| `npm run build` | eseguita | riuscita: 22 risorse di base e 86 documenti facoltativi. Restano solo gli avvisi "use client" di lucide-react |
| `npm run e2e` | eseguita | **14/14**: 7 scenari × PC 1366×900 e Android simulato 390×844 |
| CI GitHub su 482bd21 | eseguita (lettura via API) | "verifica" *success*; "pubblica" *skipped* (PR) |
| Sonde F03 `probes.mjs` | eseguita | 76/77. IND-PUN-07 fissava il vecchio comportamento difettoso (A-06); ora il risultato è correttamente `E-SERVIZI` |
| Alternative F03 `opts.mjs` | eseguita | 9/9 |
| Confronto casuale F03 `fuzz.mjs` | eseguita | 4.307 differenze, **tutte** dovute alla nuova regola 14/13 |
| Confronto casuale F05 `fuzz_f05.mjs` | eseguita | riferimento allineato all'Allegato 1 e aggiunta casuale della voce 15: **0 differenze su 20.000** pratiche, compreso l'esito `E-SERVIZI` |
| Sonde F05 `f05.mjs` | eseguita | **22/22**: zona, ambito, 26.298 date, servizi, detrazioni, sfitto |
| Browser F03 `browser.cjs` (Pixel 7) | eseguita | 12/15. Le 3 differenze sono attese per A-12: cache sotto 100 risorse per scelta, PDF non ancora scaricato con risposta 503 e relativo messaggio in console |
| Browser F05 `f05_browser.cjs` e `f05_off.cjs` | eseguita | 14/14 sulle prove valide, più 1 informativa (R-02). Due esiti negativi del primo giro erano errori della prova: un nome file con "+" codificato da me e una ricarica rimasta sulla sezione Fonti. Ripetute correttamente: superate |
| Rete e privacy (`net.cjs`) | eseguita | solo l'origine locale |
| Aree di tocco (`tiny.cjs`) | eseguita | nessun bersaglio sotto 24 px |
| Esportazioni | eseguita | PDF (`pdftotext`) e XLSX (`openpyxl`) conformi |
| URL delle fonti | eseguita | 77/77 formalmente validi; 33/34 indirizzi distinti raggiungibili |
| Telefono reale, TalkBack, installazione da Chrome Android | **solo documentale** | non eseguite in questo ambiente |

Gli script nuovi sono in `prove_f05/`. Vanno collocati, come quelli F03, in una cartella di secondo livello del checkout di `codex/f02-applicazione`. Le prove nel browser richiedono `npm run build` e `node scripts/serve.js`, e usano Chromium in `/opt/pw-browsers/chromium`.

## 4. Anomalie residue

| ID | Gravità | Descrizione | Azione suggerita |
|---|---|---|---|
| R-01 | Lieve | L'URL della fonte `MEF_Indicazioni_versamento_seconda_rata_IMU_2026.pdf` (`https://www.finanze.gov.it/it/fiscalita-regionale-e-locale/Imposta-municipale-propria-IMU/`) risponde **404**; la home del sito risponde 200. La copia locale del PDF, verificata con SHA-256, resta disponibile. | Sostituire con la pagina corrente del Dipartimento delle Finanze o con l'URL diretto del documento. |
| R-02 | Info | Il service worker riconosce i documenti solo con il percorso letterale: `3+2.pdf` sì, `3%2B2.pdf` no, quindi offline quella forma fallisce. L'app genera sempre la forma letterale, per cui l'utente non è colpito. | Facoltativo: normalizzare i percorsi con `decodeURIComponent` nel service worker. |
| R-03 | Lieve, documentale | La documentazione F01 descrive ancora la vecchia regola cartografica: §3 della specifica (RMSE ≤ 5 m, avviso a 25 m, zona prudente), R-ZON-02, `W-ZONA-CONFINE` e TC-ZON-02. L'app sostituisce a video il testo di R-ZON-02, ma i documenti F01 scaricabili da *Regole e fonti* riportano il testo originale. | Allineare i documenti F01 alla variazione autorizzata, senza toccare il codice: sono documenti di competenza di Opus, da aggiornare su richiesta. |
| R-04 | Documentale | Non sono stati provati un dispositivo Android fisico, l'installazione da Chrome, TalkBack e una misura del contrasto. Codex dichiara lo stesso limite. | Prova manuale su un telefono reale dopo la pubblicazione. |
| R-05 | Info | Interpretazioni prudenziali dichiarate e non risolvibili dal codice: quadriennio della detrazione giovani per periodi d'imposta (A-11), IRPEF fondiaria al 50% sullo sfitto non inclusa nel netto (A-14). Restano le altre questioni aperte F01 con le relative alternative. | Nessuna. |
| R-06 | Info | Chi aggiorna dalla versione F02 deve scaricare di nuovo le fonti offline. Lo spiega il README. | Nessuna. |
| R-07 | Info | Avvisi di build "use client" di lucide-react. | Nessuna. |

## 5. Impedimenti alla pubblicazione

1. **GitHub Pages non attivato.** L'API indica `has_pages = false`. Il job `pubblica` (`actions/deploy-pages`) fallirebbe al primo push su `main` se non è impostato *Settings → Pages → Build and deployment → Source: GitHub Actions*. È un'azione del proprietario, da fare prima o subito dopo il merge, poi rilanciando il workflow con *Run workflow*.
2. Nessun altro impedimento:
   - il workflow pubblica solo da `main`, dopo test, build ed e2e;
   - percorso relativo compatibile con `/PINEROLO_AFFITTI/`;
   - CI verde sul commit candidato;
   - PR senza conflitti.

R-01 e R-03 non impediscono la pubblicazione.

## 6. Ambiente

- Container Linux, Node v22.23.5, Chromium di sistema, Playwright del progetto, Python 3.13 con Pillow e openpyxl, `pdftotext`.
- Checkout separato al commit `482bd21`, usato in sola lettura per il codice.
- Le uniche chiamate di rete sono state le richieste HTTP ai 34 indirizzi istituzionali delle fonti e le letture via API GitHub.
