# F06 · Pinerolo Affitti per il proprietario

**Stato al 17 dicembre 2026** · Anteprima per il collaudo del proprietario. La validazione su smartphone fisico e l’autorizzazione al rilascio restano aperte. Nessun merge, pubblicazione su Pages o release dell’APK.

Il ramo `codex/f06-usabilita` parte dalla versione Android `6bde31a`, successiva a `a920db1` della [PR #2](https://github.com/giacomo84github/PINEROLO_AFFITTI/pull/2). La [PR #3](https://github.com/giacomo84github/PINEROLO_AFFITTI/pull/3) è diretta a `codex/f02-applicazione`, così la revisione riguarda le modifiche successive alla PR #2. Il codice della prima anteprima F06 è in `e6f8b91`. Il workflow ammette la verifica della PR su entrambi i rami di destinazione e riserva il deploy a `main`.

## Consegne e percorso di prova

- [Guida rapida per il proprietario](GUIDA_RAPIDA_UTENTE.md) e [istruzioni Android](android/README.md)
- [Registro di 52 anomalie](REGISTRO_ANOMALIE_UX.tsv) con causa, intervento, file, prove, evidenza e stato
- [Matrice di accettazione](MATRICE_ACCETTAZIONE_F06.tsv) con 20 punti del mandato, 6 dell’addendum e 13 casi operativi
- [Esiti effettivi](ESITI_TEST_F06.tsv) e [schermate dell’app eseguita](EVIDENZE_F06/)

Il mandato riporta i numeri e i titoli delle sole UX-41–52. Nel ramo applicativo e nel ramo Opus consultato manca un elenco originario numerato delle prime 40. Per UX-01–40 ho ricostruito la numerazione dai requisiti e dalle regressioni descritte, indicandone la provenienza in ogni riga. L’ultima colonna distingue le due fonti. Le anomalie storiche mantengono gli identificatori A e R nella colonna di tracciabilità e nel riscontro in fondo al rapporto.

Per le prove nel browser i codici senza suffisso indicano entrambe le esecuzioni `-PC` e `-MOB`. P3, P4, P5, P6 e PL sono i percorsi da vuoto rispettivamente su 3+2, 4+2, 5+2, 6+2 e 4+4. Le sigle F06-C, Z, M, L, S e O identificano rispettivamente Cravero, zona, modalità, migrazione, superfici e ottimizzazione.

## Che cosa cambia per chi affitta

La panoramica inizia vuota. Si può scegliere un esempio separato. Per la prima stima del concordato bastano la zona confermata e la superficie dell’abitazione. Un dato ancora da controllare resta distinto da una risposta negativa. Il proprietario può passare al 4+4 con il solo canone libero anche se la zona è incerta. Attestazioni e dichiarazioni si raccolgono durante la preparazione del contratto.

| Domanda | Dove trovare la risposta |
|---|---|
| Quanto posso chiedere? | [Canoni](EVIDENZE_F06/5-2_390_05-intervalli.png) mostra intervalli, canone scelto, massimo potenziale e stima con le prove indicate per ciascuna durata. |
| Quale durata conviene? | [Grafico](EVIDENZE_F06/5-2_390_07-grafico.png) e [orizzonte comune](EVIDENZE_F06/5-2_390_07-pluriennale.png) confrontano il netto annuale e cumulato a parità di ipotesi. |
| Quanto pago di tasse? | [Imposte](EVIDENZE_F06/5-2_390_06-imposte.png) distingue cedolare, IMU, requisiti, riferimento attuale e agevolazioni ipotizzate. |
| Quanto mi resta? | [Scheda a 320 px](EVIDENZE_F06/3-2_320_07-scheda.png) con netto mensile equivalente, netto annuale e canone libero di parità. |
| Come posso aumentare il canone? | [Scelte da mantenere](EVIDENZE_F06/5-2_390_05-ottimizza.png) e [modifiche future](EVIDENZE_F06/5-2_390_05-interventi.png) con costi, prove e conseguenze. |
| Quali condizioni devo rispettare? | [Dotazioni](EVIDENZE_F06/5-2_390_03-dotazioni.png), [clausole](EVIDENZE_F06/5-2_390_04-condizioni.png) e dettaglio delle variazioni. |
| Che documenti devo preparare? | [Attestazione](EVIDENZE_F06/5-2_390_08-documenti.png) e [registrazione](EVIDENZE_F06/5-2_390_08-registrazione.png) in una procedura di nove fasi. |
| Dove devo andare? | [Mappa e rubrica](EVIDENZE_F06/5-2_390_09-uffici.png) con 33 uffici e associazioni. |
| Entro quando? | [Scadenze](EVIDENZE_F06/5-2_390_10-scadenze.png) con responsabile, attività, date passate, filtri ed esportazione iCalendar. |

### Fatti, scelte e risultati derivati

- **Fatti**. Misure calpestabili, classe indicata dall’APE, dotazioni, date e spese note, rendite e quote. In mancanza di APE conosciuto si esplicita una simulazione neutra. L’assenza accertata, F, G e NC determinano il −5%. Una classe finale richiede lo studio approvato. Senza data di firma l’età è valutata alla data di consultazione, senza decorrenza si simula l’intero anno. Le date ipotizzate non generano scadenze o bozze.
- **Scelte del proprietario**. Zona manuale, contratto, deposito e garanzie, recesso libero, canone libero e importo concordato da verificare. Zero mensilità da solo non attiva la rinuncia alle garanzie. La riduzione del minimo è zero con “Nessuna”. Le percentuali discrezionali motivate, i valori unitari e le ipotesi normative alternative sono in avanzata.
- **Risultati**. Superficie, maggiorazione dimensionale, punti, fascia, intervalli, aumenti e riduzioni, cedolare e IMU sono calcolati. Se manca una rendita si mostra la cedolare provvisoria sul canone e si rinvia la verifica della base minima catastale e del netto. I benefici in attesa di attestazione sono ipotesi. La simulazione non sostituisce la verifica delle associazioni.

Il motore F01–F05 rimane la base. I nuovi calcoli di scenario sono in [decisions.js](src/guide/decisions.js). Le variazioni puntuali al motore distinguono l’APE ignoto, rendono riutilizzabile il controllo delle date e permettono al confronto di ricevere i parametri della singola simulazione, compreso il tetto alternativo del 3+2 in proroga. I 125 identificatori originari, i file normativi, le formule delle superfici, le aliquote tabellari e il catalogo non sono cambiati.

### Regole di scelta e limiti

Per ciascuna durata si verificano le combinazioni dei requisiti dichiarati, con ricalcolo di punti e fascia ogni volta che cambia il trattamento della cucina. Arredo completo e aumento cucina sono alternativi. La scelta può anche conservare il punto cucina rinunciando all’aumento. Nuova costruzione e bonus energetico positivo sono alternativi. La riduzione energetica obbligatoria resta nel calcolo. L’ipotesi alternativa Q-18 è consultabile come differenza informativa nei dettagli avanzati del caso pertinente.

Per i lavori la base massima al centesimo è strettamente inferiore alla spesa divisa per 24. Si verifica anche il risultato senza l’aumento se questo vincolo rendesse il canone meno favorevole. Il confronto non usa proposte incompatibili. Una proposta fuori intervallo resta visibile con l’eccedenza e la sostituzione in un tocco. Per una proposta interna si cerca una ripartizione effettivamente compatibile. Quando si seleziona una combinazione precisa, il limite è quello della combinazione scelta.

Il massimo con le caratteristiche indicate, il risultato senza aumenti facoltativi e quello con i documenti indicati sono confrontabili. Il pannello di ottimizzazione separa le modifiche future. Le clausole bloccate vengono rispettate. La ricerca determina il miglior canone fra le ipotesi valutate. Gli interventi ipotizzati comprendono arredi, cucina, lavori, efficientamento, clima, serramenti, sicurezza e lavanderia. I preventivi reali, la fattibilità edilizia e il rischio economico della rinuncia alle garanzie rimangono da valutare. L’incremento del netto annuo confronta canoni a parità di spese ricorrenti ed esclude il costo iniziale dei lavori. Il miglior aumento lordo può avere un costo sproporzionato.

Il confronto è esclusivamente in cedolare secca, senza adeguamento ISTAT. I concordati sono confrontati sotto l’ipotesi dichiarata di conformità e ottenimento dei benefici. In mancanza di conferma si mostra anche il riferimento a parità di canone con cedolare ordinaria al 21% e IMU senza benefici non dimostrati. È un confronto prudenziale. Il regime effettivo va verificato prima della stipula. Per il 2025 e il 2026 l’IMU ordinaria è 1,02%, la comunale agevolata 0,48% e la riduzione nazionale del 25% porta allo 0,36% nei mesi con entrambi i requisiti. Con la sola riduzione nazionale sull’ordinaria il risultato è 0,765%. Le annualità successive sono proiezioni da verificare. Restano le 25 questioni F01, di cui 22 aperte, due parziali e una risolta. Vedi [questioni e fonti](DOCUMENTAZIONE/QUESTIONI_NORMATIVE_APERTE.md).

## Riproduzione di via Enrico Cravero

Il percorso F06-C parte da una pratica vuota. Usa **Via Enrico Cravero, Pinerolo**, senza numero, Area 1 selezionata a mano, abitazione 52 m², terrazza 10 m², classe C, libero 1.000,00 € e proposta 800,00 €. Nessuna dotazione, spesa, rendita, clausola o attestazione è stata inventata. Senza una durata confermata, la stessa proposta è stata provata separatamente sulle quattro durate.

La terrazza contribuisce con 2,50 m². La superficie convenzionale è 54,50 m² e il 20% la porta a **65,40 m²**. La classe C rende possibile il 5%. Con zero punti documentati dalle risposte disponibili la simulazione parte dalla fascia base e mostra le altre come ipotesi separate. Non si può concludere quale sia la fascia reale. Senza rendita manca il netto definitivo.

| Durata | Minimo provvisorio | Massimo potenziale nella fascia base con classe C | Differenza da 800,00 € nello stesso scenario |
|---|---:|---:|---:|
| 3+2 | 98,10 € | 274,68 € | 525,32 € |
| 4+2 | 98,10 € | 281,55 € | 518,45 € |
| 5+2 | 98,10 € | 288,41 € | 511,59 € |
| 6+2 | 98,10 € | 295,28 € | 504,72 € |

[Superficie](EVIDENZE_F06/Cravero-1-superfici.png) · [Tre fasce ipotetiche](EVIDENZE_F06/Cravero-2-fasce.png) · [Proposta](EVIDENZE_F06/Cravero-3-proposta.png) · [Alternative arredo](EVIDENZE_F06/Cravero-4-alternative.png)

### Come si spiegano le vecchie cifre

F06-03 riproduce il comportamento di calcolo usando dati inversi per la diagnosi. Non sono dati acquisiti sull’immobile. La schermata originale non contiene il punteggio né tutte le impostazioni. La ricostruzione delle cause è verificabile nel codice di `6bde31a`.

1. In `src/Property.jsx` cambiare la classe azzerava la voce positiva energetica. Occorreva poi inserirla di nuovo. Il solo inserimento di C non aggiungeva il 5%.
2. I due comandi di arredo erano indipendenti. In `variation` di `src/model.js` veniva prodotto l’errore di incompatibilità ma il totale grezzo includeva comunque 10 + 5 + 2,5 + 2,5 + 10 = **30%**. Non è provato il diritto a nessuna delle cinque voci.
3. **327,00 €** è la base corrispondente a 65,40 × 5,00 €/m². **425,10 €** è 327,00 × 1,30. La vecchia vista di dettaglio mostrava la base e il calcolo grezzo, mentre il prospetto generale oscurava gli importi in presenza di errori.
4. La verifica della proposta confrontava invece il massimo tabellare della fascia comprensivo dei massimali delle voci selezionate. In Area 1, nella ricostruzione a +30%, il tetto di 5,10 €/m² del 4+2 in fascia alta dà 333,54 × 1,30 = 433,602, arrotondato a **433,60 €**. La differenza 800,00 − 433,60 è **366,40 €**. La base a 5,00 e il tetto a 5,10 spiegano i due risultati diversi. Questa corrispondenza aritmetica non conferma durata, caratteristiche o ammissibilità.
5. La F06 scarta gli insiemi incompatibili prima di scegliere il prezzo. Un vecchio file che somma i due arredi richiede riconferma e mostra [le alternative](EVIDENZE_F06/Migrazione-arredo.png). Una variazione esclusa è indicata nel dettaglio.

### Due verifiche indipendenti delle pertinenze

- [Soglia di 41 m²](EVIDENZE_F06/Soglia-41.png). Nel profilo separato da 41 m², aggiungere 1 m² di terrazza porta da 53,30 m² maggiorati a 51,56 m². Il massimo del 3+2 in Area 1, fascia base, varia di −6,96 € al mese e −83,52 € all’anno. La discontinuità è rimasta quella dell’accordo.
- [Veranda e punteggio](EVIDENZE_F06/Veranda-punteggio.png). In un altro profilo da 52 m² il coefficiente prudenziale zero lascia invariata la superficie. Confermare la dotazione qualificante porta il punteggio da 4 a 5 e la fascia da base a media. Effetto di +31,20 € mensili e +374,40 € annui. Per questo motivo i singoli effetti sono calcolati per differenza, ricalcolando le dipendenze, e non sono additivi.

### Caso del libero da 1.000,00 € al mese

F06-14 e PL verificano separatamente un anno intero, quota del 100%, nessuna spesa aggiuntiva e rendita di prova di 1.200,00 €, coerente con l’IMU osservata. Questa rendita non è attribuita alla casa di via Cravero.

| Grandezza | Primo anno |
|---|---:|
| Canoni lordi | 12.000,00 € |
| Cedolare di competenza al 21% | 2.520,00 € |
| IMU ordinaria su 1.200,00 × 1,05 × 160 | 2.056,32 € |
| **Netto di competenza** | **7.423,68 €** |
| Netto mensile equivalente | 618,64 € |
| Flusso di cassa senza saldo precedente né acconti | 9.943,68 € |

La differenza di **2.520,00 €** è la cedolare maturata e ancora da versare nel primo anno simulato. A condizioni identiche, il secondo anno sconta 2.520,00 € di saldo e 2.520,00 € di acconti e la cassa scende a 4.903,68 €. Il reddito di competenza rimane 7.423,68 €. La differenza dipende dalle tempistiche. [Schermata dei movimenti](EVIDENZE_F06/4-4_390_07-cassa.png).

## Collaudo eseguito

| Controllo | Esito |
|---|---|
| Node.js 24.22.3 | **194/194**. Conservati 170 test precedenti con i 125 casi F01. Aggiunti 24 test F06. In F06-23 verificati gli estremi dell’ottimizzatore rispetto all’enumerazione esaustiva su 80 profili riproducibili. |
| Combinazioni | 12.288 chiavi distinte, 6.144 compatibili e 6.144 incompatibili, più una riga 4+4. Verifica delle 18.432 coppie ammissibili combinazione–zona. Il file esportato contiene 12.290 righe inclusa l’intestazione. |
| Opus F05 | 22/22 sonde nel codice indipendente, incluse 26.298 scadenze con date iniziali 2025–2032 e durate da uno a dodici anni. Altre 20.000 pratiche casuali con zero differenze. |
| Chromium e Playwright | **40/40**, 20 su PC e 20 su Android simulato, inclusi i controlli sulla soglia di superficie e sull’ottimizzatore. Adattati i selettori ai nuovi comandi, che includono l’apertura esplicita dell’esempio nelle prove storiche. Verifiche di accessibilità automatiche con axe sulle 13 sezioni. |
| Build e fonti | Build web e Android riuscite. Rigenerazione del catalogo identica. 18 risorse iniziali per 4.221.401 byte nella PWA di prova. 77 fonti e 9 documenti F01 facoltativi. Download, integrità, rimozione e riapertura senza rete verificati. |
| Aggiornamento PWA | Passaggio dalla build reale di `6bde31a` alla F06 alla stessa origine, sostituzione della cache di base, [riapertura fuori rete](EVIDENZE_F06/Aggiornamento-PWA.png) della pratica da 506,52 € e dell’accordo di 289.744 byte. |
| Contenuto APK | Firma v2 e v3 e allineamento verificati con Android Build Tools 35.0.0. Nelle **9 prove superate** sui file estratti dall’APK, Chromium simula il canale di salvataggio Android e serve le fonti dalle copie locali. Verificati 13 schermi, PDF, Excel, JSON, iCalendar, GPS, zona, archiviazione e controllo delle 86 impronte. |

Nella prova AVD-01 il gestore pacchetti di Android 15 virtuale x86_64 ha aggiornato con successo l’anteprima installata dalla 1.1.0-f06 alla 1.1.1-f06. Dopo un riavvio dei servizi di sistema, `dumpsys package` ha confermato il codice 7 e l’identità separata. Il primo tentativo di apertura è avvenuto durante l’avvio di Android, con profilo ancora bloccato e riavvio dei servizi per un errore dello stack di rete di sistema.

**AVD-02 · Apertura nell’emulatore Android non superata.** Dopo lo sblocco Android ha avviato l’attività, ma il processo che disegna il contenuto si è interrotto prima della panoramica. L’app ha mostrato il [messaggio di recupero](EVIDENZE_F06/Android15-WebView.png). Anche il secondo tentativo con **Riprova** si è interrotto allo stesso punto. I [riscontri di sistema](EVIDENZE_F06/Android15-riscontro.txt) mostrano lo stesso segnale 5 nello stesso punto della stessa libreria WebView 124 anche in una prova precedente con l’app di controllo di Chromium, indipendente da Pinerolo Affitti. Questo indica un problema riproducibile anche fuori dall’app nell’ambiente virtuale senza accelerazione hardware. Non permette di stabilire se l’anteprima si apra sul telefono del proprietario. Restano da verificare lì avvio, tastiera, accessibilità, GPS, importazione ed esportazione. Le 51 schermate dei percorsi nel browser sono distinte dalla schermata di errore nativa.

I cinque percorsi principali partono dalla schermata iniziale vuota, senza inserimenti diretti nel modello o nel database. Il test immette i dati attraverso i controlli dell’interfaccia. I cinque profili sintetici hanno dati di prova espliciti, tra cui il civico 12 e una rendita di 1.200,00 €. Sono distinti dal caso F06-C privo di civico e rendita. Il percorso P6 prosegue a rete disattivata dopo l’installazione. Tutti arrivano alla scelta della durata, ai moduli, alla mappa degli uffici, alle spunte, al file calendario e alla riapertura della pratica.

| Percorso | Profilo di collaudo | Canone di prova | Evidenza mobile |
|---|---|---:|---|
| P3 | Non arredato | 392,40 € | [320 px](EVIDENZE_F06/3-2_320_07-scheda.png) |
| P4 | Arredo completo e acquisti | 450,28 € | [360 px](EVIDENZE_F06/4-2_360_07-scheda.png) |
| P5 | Nuova costruzione | 459,11 € | [390 px](EVIDENZE_F06/5-2_390_07-scheda.png) |
| P6 | Ristrutturazione | 450,61 € | [430 px](EVIDENZE_F06/6-2_430_07-scheda.png) |
| PL | Libero e APE sconosciuto | 1.000,00 € | [390 px](EVIDENZE_F06/4-4_390_07-scheda.png) |

Le schermate con prefisso `5-2_390_` documentano l’intero percorso, dall’[inizio](EVIDENZE_F06/5-2_390_00-inizio.png) al [ripristino](EVIDENZE_F06/5-2_390_11-ripristino.png). I controlli misurano scorrimento orizzontale, sovrapposizioni, tagli di testo e unità. Le immagini con suffisso `tastiera` usano focus sul campo decimale e area visibile ridotta a 365 px di altezza. Simulano lo spazio occupato dalla tastiera. La prova del selettore Android, del pulsante Indietro, di TalkBack, del GPS e della tastiera su uno smartphone fisico resta al proprietario.

Durante lo sviluppo il cambio durata ha rivelato due componenti con la stessa chiave, che potevano duplicare la verifica della proposta. Ora le chiavi sono distinte e F06-C cambia in sequenza tutte le durate concordate. Un altro controllo contava anche i dettagli delle condizioni presenti come possibili interventi futuri. Il selettore della prova distingue ora gli interventi dalle voci informative e controlla che bloccare tutte le modifiche lasci zero proposte future.

### Correzione dell’anteprima 1.1.1

Il collaudo aggiuntivo dell’APK da pratica vuota ha rivelato un blocco di «Come posso aumentare il canone?» sotto la soglia per le dotazioni superiori. Il componente del dettaglio riceveva il calcolo e il piano scelto ma non il campo `peak`. Quando la maggiorazione per dotazioni superiori era disattivata, il controllo dell’opzione `row.peak.s.j` interrompeva la schermata. Ora il componente riceve la riga completa dello scenario valutato. La correzione in `src/guide/Rents.jsx` conserva le formule.

La prova [F06-O](EVIDENZE_F06/Ottimizzatore-netto.png) usa un profilo di prova separato da via Cravero. L’abitazione misura 76,50 m², è in Centro, in classe C e senza arredi. Si mantengono le due mensilità di deposito e si escludono nuovi arredi e lavori. Prima di inserire la rendita, l’app collega al campo mancante. Inserendo 670,50 € e ipotizzando il recesso libero a tre mesi il massimo aumenta di **8,04 € al mese**, pari a **86,84 € netti all’anno** nello scenario simulato. Il confronto sottrae le due cedolari arrotondate separatamente. Bloccando anche il recesso non rimangono modifiche ipotizzate. Le prove APK-06–09 ripetono il percorso sugli asset firmati a 320, 360, 390 e 430 px.

## Cartografia e riservatezza

La scelta rimane soltanto manuale. L’Allegato 0 resta visibile con Centro rosso, Semicentro blu e Periferia grigia. Né GPS, né coordinate, né tocco, né risultati della ricerca inseriscono o suggeriscono una zona. La [carta con punto](EVIDENZE_F06/5-2_390_01-zona.png) mantiene l’avvertenza sugli scarti di 80–120 m misurati da Opus e sul margine prudenziale di 150 m. Un caso al confine richiede conferma del Comune o di un firmatario.

L’indice locale usa 360 vie e 8.293 numeri dell’[estratto ANNCSU del 28/01/2025 distribuito da onData](https://github.com/ondata/archivio_anncsu/tree/main/output). Il file di Pinerolo non offre una posizione verificabile per ogni civico. Per i punti disponibili in rubrica l’app indica se ha localizzato l’edificio o solo la via. Negli altri casi si può toccare la carta o richiedere la ricerca online. Solo la richiesta esplicita invia l’indirizzo a Photon di komoot su dati OpenStreetMap. F06-Z usa risposte controllate sia valide sia di errore. La rete di collaudo non ha consentito di validare la disponibilità del servizio dal vivo. I risultati fuori Comune vengono scartati. Non è stato svolto un nuovo controllo HTTP completo dei siti istituzionali.

Le pratiche restano nell’archivio IndexedDB locale. L’importazione verifica la struttura, conserva le informazioni e le vecchie spunte, distingue i valori predefiniti ambigui e richiede di ricontrollare le combinazioni incoerenti. Un vecchio deposito a zero senza rinuncia esplicita e un APE predefinito assente sono trattati come da confermare. Si conserva il riepilogo delle percentuali precedenti. L’anteprima Android è un’app separata, quindi per trasferire una pratica dal vecchio APK occorre il backup JSON. Nessun dato del dispositivo viene pubblicato.

## Tracciabilità storica

La [matrice F04](RAPPORTO_F04.md) e il [riscontro V-01](RAPPORTO_V01.md) restano consultabili. Le righe seguenti identificano cosa è stato riesaminato in questa fase senza rinumerare i rilievi F03.

| Rilievo | Verifica e stato nella F06 |
|---|---|
| A-01 e A-02 | Carta manuale, nessuna zona predefinita e nove punti indipendenti. Confermato il limite geografico. |
| A-03 | Build e suite su Node.js 24 come nel workflow. |
| A-04 | 4+4 con stipula precedente al 2025 verificato, ambito dei concordati invariato. |
| A-05 | Scadenze del 29 febbraio e confronto indipendente superati. |
| A-06 | Servizi consecutivi, azzeramento e controllo delle vecchie pratiche. |
| A-07 e A-08 | Icona adattiva, selettori con testo su più righe, bersagli touch e axe. Resta TalkBack sul dispositivo. |
| A-09 e A-10 | Fonti, moduli, formattazione in PDF e Excel riconfermati. |
| A-11 | Detrazione giovani separata in avanzata, quattro periodi compreso il primo parziale. |
| A-12 | Pacchetti separati, nessun download iniziale dell’archivio. |
| A-13 | Verifica del vincolo di pubblicazione solo da main. GitHub Pages disattivato alla verifica, nessun deploy richiesto per l’APK. |
| A-14 | Avviso sull’eventuale imposizione esclusa per lo sfitto conservato. Nessun motore IRPEF aggiunto. |
| F05 R-01, R-02 e V-01 | Portale MEF, varianti + e %2B del PDF, documentazione e tre casi zona confermati nelle prove. |

## Ripetibilità

Compilare con Node.js 24. Con Chromium di sistema si può impostare `CHROMIUM=/usr/bin/chromium`. L’SDK Android e la chiave privata servono solo per creare un nuovo APK firmato.

```sh
npm ci
npm test
npm run build
npx playwright install chromium
EVIDENZE_F06=EVIDENZE_F06 npm run e2e
PREVIOUS_DIST=/percorso/build-precedente/dist node scripts/test-update.mjs
npm run apk:preview
node android/test-apk.mjs android/build/Pinerolo-Affitti-F06.apk
```

Per ottenere la build precedente compilare in una cartella separata `6bde31a` con `npm ci` e `npm run build`. Per i riferimenti indipendenti usare [gli script F05 di Opus](https://github.com/giacomo84github/PINEROLO_AFFITTI/tree/a018a29b08487acdeb21e9e847391996983f4bf1/COLLAUDO_F05/prove_f05) con la cartella `src` della F06, mantenendo i percorsi relativi. Eseguire `node COLLAUDO_F05/prove_f05/f05.mjs` e `node COLLAUDO_F05/prove_f05/fuzz_f05.mjs`. Le vecchie prove browser di Opus dipendono dalla precedente interfaccia. Per il nuovo percorso valgono le prove Playwright nel ramo, distinte dal riscontro indipendente del motore.

## Versione consegnata

**Affitti · F06**, versione `1.1.1-f06`, codice 7, pacchetto `io.github.giacomo84github.pineroloaffitti.anteprima`. Il file firmato è consegnato in chat. Chi ha già scaricato la 1.1.0-f06 deve riscaricare il file e aggiornare l’anteprima senza disinstallarla. L’APK e i materiali privati di firma sono esclusi dal repository.

Impronta SHA-256 di `Pinerolo-Affitti-F06.apk`

```text
acb93afe434e06a7e2eb2f435c6ae11664aa95edb0356109405691103be44efe
```

La prova del proprietario riguarda l’anteprima. La pubblicazione definitiva richiede una successiva autorizzazione esplicita.
