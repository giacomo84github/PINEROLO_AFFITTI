# F04 — Correzioni dopo il collaudo Opus

Il codice applicativo [1770dec](https://github.com/giacomo84github/PINEROLO_AFFITTI/commit/1770dec25d93b860b23beb7a83da1c072387ea81) è sul ramo `codex/f02-applicazione` della [PR #2](https://github.com/giacomo84github/PINEROLO_AFFITTI/pull/2). Base applicativa `772c438`, [collaudo Opus 67023df](https://github.com/giacomo84github/PINEROLO_AFFITTI/tree/67023dfe26152bbb8730f97819171f6f7b6ffb56/COLLAUDO_F03). Nessun merge e nessuna pubblicazione su Pages.

**La zona è una scelta manuale.** In una nuova pratica i canoni concordati restano sospesi fino alla selezione. Il GPS, le coordinate e il tocco sulla carta spostano soltanto il punto. L’esempio iniziale conserva l’Area 1 indicata nella pratica dimostrativa. La precisione geografica rimane insufficiente per dedurre la zona.

**Il regime delle locazioni è esclusivamente la cedolare secca.** I concordati restano stime soggette alla verifica dei requisiti e all’attestazione. Nessuna interpretazione aperta è stata promossa a certezza normativa.

## Matrice delle 14 anomalie

Sono stati esaminati integralmente il rapporto F03, la matrice dei 170 requisiti, i 277 esiti e il documento delle anomalie. La matrice seguente usa i numeri e le gravità del collaudo. Il [riscontro analitico dei 277 esiti](ESITI_F04.tsv) mantiene gli ID originali.

| ID e gravità | Intervento | Verifica e limiti |
|---|---|---|
| A-01 · Grave | Conservati la carta ufficiale dell’Allegato 0 e il segnaposto. Eliminati classificazione, distanza dai confini, suggerimenti, ripiego sull’Area 3 e proposta automatica di Q-05. Si può annullare una scelta. | Senza zona il blocco `E-ZONA` esclude importi, confronto e bozza dei concordati anche in presenza di offerte. Il libero resta disponibile. Caso ospedale verificato con GPS simulato. Il limite di 5 m resta indimostrato. |
| A-02 · Informativa | Aggiunti i nove punti indipendenti OSM/Nominatim del collaudo Opus, compreso l’ospedale E. Agnelli. Separati i controlli storici dei poligoni. | I nove punti consentono di verificare la visualizzazione e l’indipendenza del canone dalle coordinate. I 22 controlli generati da F02 misurano la coerenza interna. Manca una doppia verifica umana sul territorio. |
| A-03 · Informativa | Verificata la versione Node del flusso di integrazione e ripetuta la suite su entrambe le versioni principali. | 168/168 sia con Node 24.22.3 sia con Node 22.24.0. GitHub Actions usa Node 24. |
| A-04 · Lieve | La data minima dell’Accordo, 1° gennaio 2025, viene applicata ai soli concordati in ciascuna colonna, indipendentemente dal contratto selezionato. | 4+4 con stipula 31 dicembre 2024 ammesso al 21%. Concordati precedenti fuori ambito. Restano i vincoli su comune, soggetto, categoria e anni fiscali simulabili dal 2025. |
| A-05 · Lieve | Fine annualità e scadenza pluriennale calcolate senza sottrarre due volte il giorno mancante di febbraio. Ricalcolati disdetta e RLI. | 3+2 dal 29/02/2028 con disdetta entro 28/08/2030, scadenza 28/02/2031 e RLI dal termine festivo 30/03 al 31/03/2031. Verificate le altre durate e i mesi di 28, 29 e 31 giorni. |
| A-06 · Lieve | L’Allegato 1 richiede servizio completo (13) per il secondo con almeno lavabo e WC (14). La voce 15 richiede entrambi. Deselezionare un prerequisito azzera i dipendenti. | Le pratiche incoerenti importate ricevono `E-SERVIZI` e non generano una bozza. Con 13, 14 e due servizi ulteriori si ottengono 2,5 punti e 3 elementi. |
| A-07 · Lieve | Aggiunta icona Android `maskable` RGB 512 × 512 con fondo pieno. Conservate le icone standard 192 e 512. | Tre file raggiungibili. Il simbolo resta entro un raggio di 171 px, inferiore ai 204,8 px della zona sicura. Installazione fisica non provata. |
| A-08 · Lieve | Ingranditi collegamenti e bersagli touch, caselle da 24 px, etichette accessibili e sillabazione delle intestazioni. Gli uffici troppo vicini si raggruppano allo zoom corrente. | Playwright e axe-core sulle 13 sezioni a 390 e 1.366 px, inclusi i 77 collegamenti aperti nell’archivio. Opus a 412 px. Nessun comando rilevato sotto 24 px o scorrimento orizzontale della pagina. Restano da provare TalkBack e un telefono reale. |
| A-09 · Lieve | Corretto il generatore degli URL. Usate pagine di provenienza, identificatori URN degli XML, fascicoli della Gazzetta e indici degli enti. Per le ricerche MEF via POST indicati comune, codice e anno. | 77/77 URL HTTPS istituzionali controllati localmente, 77/77 impronte corrette, 13/13 riferimenti ai moduli risolti. I collegamenti esterni possono aprire la scheda dell’ente. Il proxy ha impedito la verifica HTTP dei siti con errore 403. |
| A-10 · Lieve | Tipi distinti per importi e percentuali condivisi fra PDF e XLSX. Euro con due decimali, percentuali numeriche, larghezze per foglio. | Verificati con `pdftotext` il PDF di 12 pagine e con `openpyxl` i 9 fogli. Anni e mesi restano valori semplici. La tabella di confronto ora occupa una pagina. |
| A-11 · Lieve | Verificato il TUIR art. 16, comma 1-ter. Esplicitata l’interpretazione prudenziale in Imposte, Regole e fonti ed esportazioni. Visibile il quadriennio della pratica. | Con decorrenza a luglio 2026 la stima considera luglio–dicembre 2026 e i tre periodi successivi, fino al 2029. Lettura da verificare in dichiarazione, come precisato sotto. |
| A-12 · Media | Installazione leggera. Fonti e documenti F01 separati per file e per gruppo, con dimensione, avanzamento, interruzione, ripresa, controllo SHA-256 e rimozione. Caricamento differito di cartografia e sezioni documentali. | 22 risorse, 4.109.488 byte nella cache di base. Nessuna richiesta iniziale ai file di FONTI o DOCUMENTAZIONE. Il salvataggio facoltativo di tutti gli 86 file porta a 108 risorse. Riletti e verificati senza rete. |
| A-13 · Informativa | Controllati percorso relativo, deploy da main e permessi del workflow. | [Esecuzione 49673331803](https://github.com/giacomo84github/PINEROLO_AFFITTI/actions/runs/49673331803) su 1770dec con `verifica` riuscita e `pubblica` saltata. Repository pubblico, API `has_pages=false`, endpoint Pages 404. Impostazioni lasciate invariate. |
| A-14 · Lieve | Precisato nel confronto e nei file esportati il trattamento dello sfitto secondo D.Lgs. 23/2011, art. 8 e art. 9, comma 9. | Simulati dodici mesi sfitti per tutte le durate. Resta l’IMU, cedolare zero. L’eventuale IRPEF fondiaria e le addizionali sono escluse dal netto. |

## Risultati e differenze rispetto a F03

- Installazione pulita con `npm ci`, rigenerazione del catalogo, controllo formale del codice e build di produzione riusciti. Vite segnala due direttive `use client` di lucide-react nel bundle per il browser.
- **168 test Node superati** per ciascuna versione. Sono i 155 precedenti, inclusi i 125 ID F01, più 13 prove F04. Il prodotto cartesiano contiene 12.288 combinazioni distinte, 6.144 compatibili e 6.144 escluse, oltre alla riga libera. Controllati gli estremi di tutte le 18.432 coppie ammissibili combinazione–zona.
- **14 test Playwright superati** in Chromium, 4 originali e 10 aggiuntivi su PC 1.366 × 900 e Android simulato 390 × 844. Ripetuto inoltre il collaudo Pixel 7 di Opus a 412 × 915. Nessun contatto con terzi durante la navigazione ordinaria dei 13 schermi.
- Il caso TC-RED-01 conserva per il 3+2 il canone mensile di **506,52 €** e il netto annuo di **5.107,54 €**. Il 4+4 da 650,00 € produce **5.133,84 €** netti. Gli importi delle celle XLSX restano utilizzabili nelle formule.

Nel TSV i 277 riscontri si dividono in 243 controlli confermati, 26 prove storiche, 7 aspettative aggiornate e 1 limite geografico residuo. Le prove storiche e le aspettative aggiornate sono separate per rendere leggibili i cambiamenti di requisito.

### Prove indipendenti di Opus

Gli otto script di `COLLAUDO_F03/prove_indipendenti` sono stati eseguiti dalla copia del commit di collaudo sul codice F04. Per il browser è stato selezionato il Chromium di sistema. Le seconde esecuzioni descritte qui sotto mantengono separati i risultati originari.

| Prova | Risultato osservato |
|---|---|
| `probes.mjs` e `opts.mjs` | 76/77 sonde originali e 9/9 opzioni. IND-AMB-02 e IND-DAT-08 ora passano. IND-PUN-07 si aspettava il vecchio punto per due bagni aggiuntivi senza 13 e 14. Il test F04 verifica zero punti, zero elementi ed errore bloccante. |
| `fuzz.mjs` | Con seme 12345, 4.307 differenze su 20.000 pratiche per la voce 14 senza 13. Ripetuto il confronto sugli stessi input escludendo dal punteggio atteso il 14 privo di 13 e verificando il relativo errore. **Zero difformità su 20.000**. Riprodotti separatamente sul codice F02 i 1.771 scarti del vecchio riferimento in virgola mobile. Per il confronto valido si usano centesimi interi. |
| `browser.cjs` | 12/15 al primo accesso. IND-PWA-05 richiede almeno 100 risorse, IND-OFF-02 apre il PDF prima del download e IND-CON-01 rileva il conseguente HTTP 503. Con l’unica preparazione aggiuntiva del download volontario dei due gruppi, **15/15**. L’Accordo è leggibile offline anche scaricandolo da solo (289.744 byte). |
| `net.cjs`, `tiny.cjs` | Solo origine locale. Nessun bersaglio sotto soglia nelle cinque schermate di dettaglio. |
| `px.mjs`, `mark.mjs` | Ricalcolate le posizioni e riesaminate le tre tavole di verifica F03. Il programma restituisce coordinate grafiche e visibilità. Lo script storico non trova più zona e distanza. Le tre asserzioni TC-ZON e i 22 punti geometrici di F02 usano il classificatore storico isolato in `test/geo-f02.js`, escluso dalla PWA. Le nuove prove verificano l’assenza di suggerimenti e di interferenze sulla zona manuale. |

## Uso e limiti da conoscere

1. Aprire **Nuova pratica → Immobile e zona**. Verificare che l’immobile rientri nel Comune di Pinerolo. Scegliere **rosso · Area 1 Centro**, **blu · Area 2 Semicentro** o **grigio · Area 3 Periferia**. Il grigio corrisponde al resto del territorio comunale, privo di campitura nella carta originale. In caso di dubbio lasciare la zona vuota e consultare il Comune o un’associazione firmataria. Opus ha osservato scarti anche di 150 m.
2. Inserire superfici e dotazioni, quindi verificare variazioni, canoni, residenza e requisiti fiscali. Per le pratiche F02 riaperte controllare i servizi sanitari e confermare la zona eventualmente salvata. Dati personali e pratiche rimangono nel browser. Salvare un backup JSON prima di cancellarne i dati.
3. Per la **detrazione giovani**, il testo del TUIR parla di «primi quattro anni di durata contrattuale». Il modello mensile assume quattro periodi d’imposta a partire dalla decorrenza, con primo periodo anche parziale e nessuna quota giovani nel quinto anno solare. Stima l’età per anno, applica i limiti di reddito e residenza e confronta gli importi senza cumulo. La durata effettiva nei casi a cavallo d’anno e l’età vanno confermate in dichiarazione.
4. Per lo **sfitto**, l’IMU di norma sostituisce l’IRPEF fondiaria. Per abitazioni non locate soggette a IMU nello stesso comune dell’abitazione principale del proprietario, il 50% del reddito fondiario concorre a IRPEF e addizionali. In questi casi il netto mostrato può sovrastimare il disponibile.
5. Attendere **Disponibile offline** per usare calcoli, carta ed esportazioni. In **Regole e fonti** scegliere un file, le 77 fonti (29,8 MB) o i 9 documenti F01 (3,0 MB). Restare nella sezione fino alla conferma. La rimozione delle copie lascia intatte le pratiche. Dopo il passaggio da F02 occorre selezionare le fonti desiderate.

## Ripetere le verifiche e preparare il rilascio

Con Node.js 24 dalla radice del progetto si possono ripetere le prove con i comandi seguenti.

```sh
npm ci
python3 scripts/fonti.py
npm test
npm run build
npx playwright install chromium
npm run e2e
```

Per gli script storici usare la cartella di secondo livello indicata nel [rapporto Opus](https://github.com/giacomo84github/PINEROLO_AFFITTI/blob/67023dfe26152bbb8730f97819171f6f7b6ffb56/COLLAUDO_F03/RAPPORTO_F03_OPUS.md). Il server locale `node scripts/serve.js` riproduce il prefisso `/PINEROLO_AFFITTI/` sulla porta 4176. Avviarlo separatamente dalle prove Playwright, che gestiscono il proprio server.

Prima del rilascio il proprietario dovrà selezionare **Settings → Pages → Source → GitHub Actions**. Il workflow pubblica solo da `main`. Questa PR resta aperta per revisione.
