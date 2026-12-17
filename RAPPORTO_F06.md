# F06 · Pinerolo Affitti per il proprietario

**Stato al 17 dicembre 2026** · **1.2.2-f06 · anteprima per il proprietario**. Aggiorna la 1.2.1-f06 di `8fc9af6`. La validazione su smartphone fisico e l’autorizzazione al rilascio restano aperte. Nessun merge, pubblicazione su Pages o release dell’APK.

Il ramo `codex/f06-usabilita` parte dalla versione Android `6bde31a`, successiva a `a920db1` della [PR #2](https://github.com/giacomo84github/PINEROLO_AFFITTI/pull/2). La [PR #3](https://github.com/giacomo84github/PINEROLO_AFFITTI/pull/3) è diretta a `codex/f02-applicazione`, così la revisione riguarda le modifiche successive alla PR #2. Il codice della prima anteprima F06 è in `e6f8b91`. Il workflow ammette la verifica della PR su entrambi i rami di destinazione e riserva il deploy a `main`.

## Consegne e percorso di prova

- [Guida rapida per il proprietario](GUIDA_RAPIDA_UTENTE.md) e [istruzioni Android](android/README.md)
- [Registro di 52 anomalie](REGISTRO_ANOMALIE_UX.tsv) con causa, intervento, file, prove, evidenza e stato
- [Matrice di accettazione](MATRICE_ACCETTAZIONE_F06.tsv) con 20 punti iniziali, 6 dell’addendum, 13 casi operativi, 13 punti M01–M13, 5 verifiche U01–U05 e 4 verifiche I01–I04 dell’ultimo mandato, per un totale di 61 righe
- [Esiti effettivi](ESITI_TEST_F06.tsv) e [schermate dell’app eseguita](EVIDENZE_F06/)

Il mandato riporta i numeri e i titoli delle sole UX-41–52. Nel ramo applicativo e nel ramo Opus consultato manca un elenco originario numerato delle prime 40. Per UX-01–40 ho ricostruito la numerazione dai requisiti e dalle regressioni descritte, indicandone la provenienza in ogni riga. L’ultima colonna distingue le due fonti. I punti del mandato finale sono tracciati separatamente nella matrice senza rinumerare i rilievi. Le anomalie storiche mantengono gli identificatori A e R nella colonna di tracciabilità e nel riscontro in fondo al rapporto.

Per le prove nel browser i codici senza suffisso indicano entrambe le esecuzioni `-PC` e `-MOB`. P3, P4, P5, P6 e PL sono i percorsi da vuoto rispettivamente su 3+2, 4+2, 5+2, 6+2 e 4+4. Le sigle F06-C, Z, M, L, S e O identificano rispettivamente Cravero, zona, percorso unico, migrazione, superfici e ottimizzazione. F06-P controlla pertinenze e clausole, F06-Q verifica il netto e le firme, F06-U riproduce il cambio di filtro mentre si carica la carta degli uffici. F06-A verifica ambito e riapertura, F06-N verifica netto e canone 4+4 equivalente.

## Ultime correzioni della 1.2.2

### Canoni e confronto

I quattro [concordati](EVIDENZE_F06/Canoni-tre-importi.png) hanno tre voci nello stesso ordine. Il **canone massimo**, in verde, conserva il valore calcolato con le prove indicate. Il **canone potenziale** comprende gli eventuali aumenti subordinati a documenti o firme ancora da ottenere. I due valori restano leggibili anche se coincidono. La riga «Canone scelto» è stata rimossa. L’importo inserito continua a essere verificato e usato per il confronto. A campo vuoto si simula il potenziale. La scheda del libero resta invariata.

MF-19 e F06-R verificano anche un profilo di prova con 52 m² di abitazione e 10 m² di terrazza in Area 1, classe C, arredo completo, spesa per arredi documentabile e bilaterale ancora da ottenere. Le ipotesi sugli arredi riguardano solo questo test.

| Durata | Canone minimo | Canone massimo | Canone potenziale |
|---|---:|---:|---:|
| 3+2 | 98,10 € | 300,84 € | 313,92 € |
| 4+2 | 98,10 € | 308,36 € | 321,77 € |
| 5+2 | 98,10 € | 315,88 € | 329,62 € |
| 6+2 | 98,10 € | 323,40 € | 337,46 € |

Nel [confronto economico](EVIDENZE_F06/Netto-mensile-4-4.png) si leggono per primi il lordo mensile, il mensile equivalente 4+4 e i due netti in verde, mensile e annuale. La parità col 4+4 resta calcolabile sugli anni interi. A parità di dati, importi e formule restano invariati.

### Requisiti fiscali

- [Cedolare secca al 10%](EVIDENZE_F06/Requisiti-Cedolare.png). Si indicano una sola volta la rinuncia agli aggiornamenti del canone e l’attestazione. Il contratto deve essere abitativo, conforme e registrato. Nella nuova pratica si ipotizzano la rinuncia e la bilaterale prevista alla stipula.
- [Riduzione IMU nazionale del 25%](EVIDENZE_F06/Requisiti-Nazionale.png). Il calcolo riutilizza le risposte precedenti. Con la sola riduzione nazionale l’aliquota ordinaria dell’1,02% scende allo 0,765%.
- [Ulteriore agevolazione comunale](EVIDENZE_F06/Requisiti-Comunale.png). Si simulano attestazione bilaterale, residenza e dimora abituale dell’inquilino e dichiarazione sostitutiva IMU al Comune. L’aliquota dello 0,48% con la riduzione nazionale scende allo 0,36%.

F06-F verifica il ricalcolo immediato per un canone di 250,00 € mensili, una rendita di 1.200,00 € e l’intero 2026. Se manca la dichiarazione o il requisito dell’inquilino, [si perde la sola agevolazione comunale](EVIDENZE_F06/Requisiti-comunale-esclusa.png). L’IMU sale da 725,76 € a 1.542,24 €, il netto annuo passa da 1.974,24 € a 1.157,76 €, la cedolare resta a 300,00 €. Con residenza e dimora dal primo luglio, il calcolo considera sei mesi per aliquota, 1.134,00 € di IMU e 1.566,00 € netti. Gli effetti delle diverse firme sono nella sezione «Attestazione e tasse».

[Senza rinuncia agli aggiornamenti](EVIDENZE_F06/Requisiti-rinuncia.png) l’opzione per la cedolare non produce effetti, neppure al 21% (art. 3, comma 11, D.Lgs. 23/2011). Il simulatore calcola l’IMU in modo indipendente. In questo caso mostra la cedolare e il netto solo come ipotesi subordinata alla regolarizzazione. Un netto effettivo in regime ordinario esula dal perimetro dell’app.

Per il beneficio comunale la domanda sulle due condizioni dell’inquilino segue il criterio prudenziale richiesto. Resta aperta Q-15. Chi in passato ha risposto «Sì» per la sola residenza o la sola dimora deve ricontrollare la risposta e chiarire il caso con l’Ufficio Tributi.

## Correzioni della 1.2.1 mantenute

- **Ambito della locazione**. Le [tre domande](EVIDENZE_F06/Ambito-locazione.png) sono positive e partono da «Sì». Ogni «No» mostra un [avviso immediato](EVIDENZE_F06/Ambito-avviso.png) sul 10% e sulle agevolazioni IMU. Per l’inquilino che stipula per attività d’impresa o professionale, l’app segnala l’incertezza fiscale. Le risposte già salvate mantengono il significato delle vecchie spunte. MF-16 verifica le otto combinazioni nei backup. F06-A ha individuato e verificato la correzione di una pratica con una sola eccezione e senza indirizzo che alla riapertura sembrava vuota.
- **Metri e dotazioni**. Il punto 2 del mandato della 1.2.1 sostituisce la precedente richiesta UX-52 sugli effetti economici delle pertinenze. I primi due passi calcolano soltanto le metrature. I valori già indicati servono a formulare le domande sulle [dotazioni](EVIDENZE_F06/Pertinenze-recuperate.png). Cambiare i metri di una pertinenza lascia invariate le risposte. Il punteggio dipende dalle scelte in Dotazioni e dai requisiti dell’accordo. Un giardino indicato solo in metri richiede la scelta dell’uso, anche alla riapertura di una vecchia pratica. Un punto prima dedotto dalla sola misura può quindi mancare fino alla risposta. MF-04, F06-P e F06-S coprono i due passaggi.
- **Confronto**. Per i concordati su dodici mesi la [scheda](EVIDENZE_F06/Netto-mensile-4-4.png) permette di confrontare il netto mensile con il canone lordo 4+4 che darebbe lo stesso netto. Il 4+4 non ripete il confronto con sé stesso. Con 250,00 € lordi, 300,00 € di cedolare e 725,76 € di IMU annue, senza altre spese, restano 164,52 € mensili. Servirebbero 425,16 € al mese con il libero. F06-N verifica anche il passaggio a 26,14 € netti e a 250,00 € equivalenti senza attestazione. Restano gli avvisi sulle agevolazioni e la quantificazione delle conseguenze fiscali. Eliminati il netto alternativo e i movimenti di cassa, anche dai riepiloghi esportati.
- **ISTAT**. Una nota nel [confronto](EVIDENZE_F06/Confronto-ISTAT.png) ricorda che durante la cedolare secca il canone non prevede adeguamenti ISTAT. Le formule di calcolo e il formato delle pratiche sono invariati rispetto al commit `344bf00`.

## Che cosa cambia per chi affitta

La panoramica inizia vuota. Si può scegliere un esempio separato. Per la prima stima del concordato bastano la zona confermata e la superficie dell’abitazione. Un dato ancora da controllare resta distinto da una risposta negativa. Il proprietario può passare al 4+4 con il solo canone libero anche se la zona è incerta. Attestazioni e dichiarazioni si raccolgono durante la preparazione del contratto.

| Domanda | Dove trovare la risposta |
|---|---|
| Quanto posso chiedere? | [Canoni](EVIDENZE_F06/5-2_390_05-intervalli.png) mostra minimo, massimo con le prove indicate e potenziale per ciascuna durata. |
| Quale durata conviene? | [Grafico](EVIDENZE_F06/5-2_390_07-grafico.png) e [orizzonte comune](EVIDENZE_F06/5-2_390_07-pluriennale.png) confrontano il netto annuale e cumulato a parità di ipotesi. |
| Quanto pago di tasse? | [Imposte](EVIDENZE_F06/5-2_390_06-imposte.png) distingue cedolare, IMU, requisiti, riferimento attuale e agevolazioni ipotizzate. |
| Quanto mi resta? | [Scheda a 320 px](EVIDENZE_F06/3-2_320_07-scheda.png) con lordo mensile, mensile equivalente 4+4, netto mensile e netto annuale. |
| Come posso aumentare il canone? | [Possibilità di aumento](EVIDENZE_F06/5-2_390_05-ottimizza.png) e [modifiche future](EVIDENZE_F06/5-2_390_05-interventi.png) con costi, prove e conseguenze. |
| Quali condizioni devo rispettare? | [Dotazioni](EVIDENZE_F06/5-2_390_03-dotazioni.png), [clausole](EVIDENZE_F06/5-2_390_04-condizioni.png) e dettaglio delle variazioni. |
| Che documenti devo preparare? | [Attestazione](EVIDENZE_F06/5-2_390_08-documenti.png) e [registrazione](EVIDENZE_F06/5-2_390_08-registrazione.png) in una procedura di nove fasi. |
| Dove devo andare? | [Mappa e rubrica](EVIDENZE_F06/5-2_390_09-uffici.png) con 33 uffici e associazioni. |
| Entro quando? | [Scadenze](EVIDENZE_F06/5-2_390_10-scadenze.png) con responsabile, attività, date passate, filtri ed esportazione iCalendar. |

### Fatti, scelte e risultati derivati

- **Fatti**. Misure calpestabili, classe indicata dall’APE, dotazioni, date e spese note, rendite e quote. In mancanza di APE conosciuto si esplicita una simulazione neutra. L’assenza accertata, F, G e NC determinano il −5%. Una classe finale richiede lo studio approvato. Senza data di firma l’età è valutata alla data di consultazione, senza decorrenza si simula l’intero anno. Le date ipotizzate non generano scadenze o bozze.
- **Scelte del proprietario**. Zona manuale, contratto, deposito e garanzie, recesso libero, canone libero e importo concordato da verificare. Zero mensilità da solo non attiva la rinuncia alle garanzie. La riduzione del minimo è zero con “Nessuna”. L’app determina percentuali e coefficienti. Il proprietario può scegliere un importo mensile entro l’intervallo.
- **Risultati**. Superficie, maggiorazione dimensionale, punti, fascia, intervalli, aumenti e riduzioni, cedolare e IMU sono calcolati. Se manca una rendita si mostra la cedolare provvisoria sul canone e si rinvia la verifica della base minima catastale e del netto. I benefici in attesa di attestazione sono ipotesi. La simulazione non sostituisce la verifica delle associazioni.

### Mandato finale e compatibilità

Il mandato unico prevale sui punti precedenti relativi a modalità avanzata, personalizzazioni, filtri di ottimizzazione ed esportazione dell’intera matrice. L’interfaccia ha un solo percorso, una coppia Indietro e Avanti per passo e un unico menu Esporta. Il riepilogo delle risposte mancanti si aggiorna automaticamente. La matrice resta fra i documenti originali e nei test del motore.

- **Misure e dotazioni**. Restano i coefficienti originali. Per la tolleranza contrattuale rimane una nota sul 2% fino a 67 m² e sul 4% oltre. Il campo e il calcolo dello scostamento sono esclusi anche per i backup. Le prove storiche sulle soglie restano eseguibili separatamente. I metri di box, cantina, soffitta e giardino non bastano per stabilire i punti. Si indica l’uso in Dotazioni.
- **Arredi**. Una [risposta sul requisito documentabile](EVIDENZE_F06/Acquisto-arredi.png) sostituisce data e importo di acquisto. L’aumento fino al 5% richiede almeno 5.000 € documentabili negli ultimi cinque anni. Il 10% per l’arredamento completo è distinto. Il cumulo resta da verificare. Se nelle vecchie pratiche mancano elementi sufficienti si richiede una verifica.
- **Clausole**. Zero deposito e due rinunce esplicite a fideiussione e altre garanzie producono un solo 2,5%. Il recesso libero con preavviso di tre mesi può aggiungere un altro 2,5%. Il [totale](EVIDENZE_F06/Clausole-totale.png) riporta i quattro incrementi mensili e annuali per differenza tra massimi con e senza le clausole, compreso l’arrotondamento.
- **Dati precedenti**. L’archivio e il formato JSON restano compatibili. Le opzioni tecniche dismesse e gli importi storici restano nei dati originari senza comandare il nuovo calcolo. Nelle anteprime precedenti alla 1.2.0 la voce «Da acquisire» corrispondeva a un’attestazione ancora mancante. Ora corrisponde alla bilaterale prevista. La rinuncia completa richiede una scelta espressa.

La struttura dell’app e il motore F01–F05 sono preservati. La guida usa [decisions.js](src/guide/decisions.js) per scegliere tra le combinazioni e [equipment.js](src/guide/equipment.js) per ricavare le domande dai dati. Gli adeguamenti già presenti nella 1.2.0 in `model.js` e `finance.js` riguardano il requisito arredi, l’esclusione dello scostamento nella guida, l’ipotesi fiscale e la frequenza dei costi. I 125 identificatori, i documenti normativi, le formule della superficie convenzionale, le aliquote tabellari e il catalogo restano invariati.

### Regole di scelta e limiti

Per ciascuna durata si verificano le combinazioni dei requisiti dichiarati, con ricalcolo di punti e fascia ogni volta che cambia il trattamento della cucina. Arredo completo e aumento cucina sono alternativi. La scelta può anche conservare il punto cucina rinunciando all’aumento. Nuova costruzione e bonus energetico positivo sono alternativi. La riduzione energetica obbligatoria resta nel calcolo. Le interpretazioni delle questioni aperte restano consultabili nelle fonti.

Per i lavori la base massima al centesimo è strettamente inferiore alla spesa divisa per 24. Si verifica anche il risultato senza l’aumento se questo vincolo rendesse il canone meno favorevole. Il confronto non usa proposte incompatibili. Una proposta fuori intervallo resta visibile con l’eccedenza e la sostituzione in un tocco. Per una proposta interna si cerca una ripartizione effettivamente compatibile. Il limite della verifica è il massimo compatibile calcolato per quella durata e per i requisiti selezionati.

Nelle combinazioni viene presentata per prima quella con il canone potenziale più alto. La guida segnala se il risultato coperto dalle prove indicate è inferiore, se servono due firme o se è ancora da definire il tipo di arredamento. «Come posso aumentare il canone?» confronta cambiamenti con incremento positivo, raggruppa quelli equivalenti e conserva inalterata la pratica. Ipotizza clausole, arredi, lavori, efficientamento e dotazioni. Il costo dei futuri interventi resta da preventivare. Il maggior netto è calcolato a parità di altre spese. Una maggiore entrata lorda da sola non garantisce la convenienza economica.

Il confronto è esclusivamente in cedolare secca, senza adeguamento ISTAT. I concordati sono confrontati sotto l’ipotesi dichiarata di conformità e ottenimento dei benefici. Il riferimento prudenziale per valutare la perdita dei benefici usa la cedolare al 21% e l’IMU ordinaria a parità di canone. Il regime effettivo va verificato prima della stipula. Per il 2025 e il 2026 l’IMU ordinaria è 1,02%, la comunale agevolata 0,48% e la riduzione nazionale del 25% porta allo 0,36% nei mesi con entrambi i requisiti. Con la sola riduzione nazionale sull’ordinaria il risultato è 0,765%. Le annualità successive sono proiezioni da verificare. Restano le 25 questioni F01, di cui 22 aperte, due parziali e una risolta. Vedi [questioni e fonti](DOCUMENTAZIONE/QUESTIONI_NORMATIVE_APERTE.md).

### Attestazione e tasse

Per un contratto non assistito si presume in partenza di ottenere la bilaterale alla stipula. Questo consente di simulare la cedolare al 10% su un concordato conforme. Le firme restano da ottenere. Le preselezioni fiscali delle nuove pratiche sono ipotesi di simulazione e si possono modificare. Una firma non dà accesso all’aliquota ridotta del Comune, agli aumenti o agli elementi riservati alla bilaterale. Il DM 16 gennaio 2017, art. 1 comma 8, e la premessa dell’accordo supportano la sufficienza di una firma sul piano nazionale. Il capitolo X richiede due firme. Per la questione aperta Q-02 la simulazione con una firma è condizionata alla conferma dei benefici nazionali e mostra anche quanto si pagherebbe se venissero esclusi.

F06-Q usa una pratica di prova separata, un 3+2 da 250,00 € mensili, anno 2026 intero, quota del 100%, rendita 1.200,00 €, rinuncia agli aggiornamenti, residenza e dichiarazione IMU indicate. Gli importi seguenti isolano il costo fiscale delle firme a parità di canone e degli altri requisiti.

| Ipotesi | Cedolare annua | IMU annua | Maggiori imposte al mese | All’anno |
|---|---:|---:|---:|---:|
| Bilaterale prevista, se ottenuta | 300,00 € | 725,76 € | 0,00 € | 0,00 € |
| [Una firma, se riconosciuta ai fini nazionali](EVIDENZE_F06/Firme-singola.png) | 300,00 € | 1.542,24 € | 68,04 € | 816,48 € |
| [Senza attestazione, riferimento prudente](EVIDENZE_F06/Firme-nessuna.png) | 630,00 € | 2.056,32 € | 138,38 € | 1.660,56 € |

Se i benefici nazionali della firma singola non vengono riconosciuti, il rischio aggiuntivo è di 844,08 € annui rispetto alla seconda riga. L’eventuale riduzione del canone massimo si legge separatamente. La stima senza attestazione non certifica l’ammissibilità del contratto. Nessun regime alternativo alla cedolare secca è simulato.

### Spese e guadagno finale

Le spese sono facoltative e a zero in una pratica nuova. L’app applica la quota del proprietario agli importi dell’intero immobile. Condominio e assicurazione sono [mensili o annuali](EVIDENZE_F06/Spese-ricorrenti.png) e vengono convertiti automaticamente. La manutenzione straordinaria, l’attestazione ove prevista, l’APE, l’assistenza e l’eventuale compenso per la registrazione sono [costi iniziali](EVIDENZE_F06/Spese-iniziali.png) addebitati una sola volta nell’anno di decorrenza. La registrazione in cedolare secca non aggiunge automaticamente imposte di registro o bollo. Il valore della casa serve al solo rendimento. Nelle vecchie pratiche i ricorrenti sono letti come annuali. Chi aveva mediato un costo iniziale deve verificare l’importo intero.

In F06-Q il netto dopo cedolare e IMU è di 1.974,24 €. Con condominio di 25,50 € mensili e assicurazione di 240,00 € annui, i costi ricorrenti sono 546,00 €. Sottraendo 880,00 € iniziali, [restano 548,24 €](EVIDENZE_F06/Spese-netto.png) il primo anno. Il [cumulato su cinque anni](EVIDENZE_F06/Spese-5-anni.png) è 6.261,20 €. Dopo salvataggio e riapertura il primo anno conserva il risultato di 548,24 €.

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

### Due verifiche separate delle pertinenze

F06-15 confronta due simulazioni nel test del motore. In Superfici si vedono solo le misure.

- [Soglia di 41 m²](EVIDENZE_F06/Soglia-41.png). Nel profilo separato da 41 m², aggiungere 1 m² di terrazza porta da 53,30 m² maggiorati a 51,56 m². Il massimo del 3+2 in Area 1, fascia base, varia di −6,96 € al mese e −83,52 € all’anno. La discontinuità è rimasta quella dell’accordo.
- [Veranda e punteggio](EVIDENZE_F06/Veranda-punteggio.png). In un altro profilo da 52 m² il [coefficiente prudenziale zero](EVIDENZE_F06/Veranda-metratura.png) lascia invariata la superficie. Confermare la dotazione qualificante porta il punteggio da 4 a 5 e la fascia da base a media. Effetto di +31,20 € mensili e +374,40 € annui. Questa differenza deriva dalla risposta in Dotazioni.

### Caso del libero da 1.000,00 € al mese

F06-14 e PL verificano separatamente un anno intero, quota del 100%, nessuna spesa aggiuntiva e rendita di prova di 1.200,00 €, coerente con l’IMU osservata. Questa rendita non è attribuita alla casa di via Cravero.

| Grandezza | Primo anno |
|---|---:|
| Canoni lordi | 12.000,00 € |
| Cedolare di competenza al 21% | 2.520,00 € |
| IMU ordinaria su 1.200,00 × 1,05 × 160 | 2.056,32 € |
| **Netto di competenza** | **7.423,68 €** |
| Netto mensile | 618,64 € |
| Flusso di cassa senza saldo precedente né acconti | 9.943,68 € |

La differenza di **2.520,00 €** è la cedolare maturata e ancora da versare nel primo anno simulato. A condizioni identiche, il secondo anno sconta 2.520,00 € di saldo e 2.520,00 € di acconti e la cassa scende a 4.903,68 €. Il reddito di competenza rimane 7.423,68 €. La differenza dipende dalle tempistiche. Questa riconciliazione storica resta nel test F06-14. La [scheda dell’app](EVIDENZE_F06/4-4_390_07-scheda.png) mostra soltanto il guadagno netto di competenza.

## Collaudo eseguito

Il registro degli esiti contiene 308 righe. Sono superate 305 verifiche. La prova AVD-02 è fallita sull’emulatore, EXT-01 è da verificare con il servizio esterno e FIS-01 attende il telefono del proprietario. Le campagne casuali e sulle scadenze sono conteggiate come verifiche aggregate.

| Controllo | Esito |
|---|---|
| Node.js 24.22.3 | **213/213**. Conservati i 170 test precedenti con i 125 casi F01. Eseguiti 24 casi F06 aggiornati e 19 regressioni MF-01–19. In F06-23 verificati gli estremi dell’ottimizzatore rispetto all’enumerazione esaustiva su 80 profili riproducibili. |
| Combinazioni | 12.288 chiavi distinte, 6.144 compatibili e 6.144 incompatibili, più una riga 4+4. Verifica delle 18.432 coppie ammissibili combinazione–zona. I controlli si svolgono nel motore, senza richiedere interventi al proprietario. |
| Opus F05 | 22/22 sonde nel codice indipendente, incluse 26.298 scadenze con date iniziali 2025–2032 e durate da uno a dodici anni. Altre 20.000 pratiche casuali con zero differenze. |
| Chromium e Playwright | **54/54**, 27 su PC e 27 su Android simulato, inclusi i controlli sulla soglia di superficie e sull’ottimizzatore. Adattati i selettori ai nuovi comandi, che includono l’apertura esplicita dell’esempio nelle prove storiche. Verifiche di accessibilità automatiche con axe sulle 13 sezioni. |
| Build e fonti | Build web e Android riuscite. Rigenerazione del catalogo identica. 19 risorse iniziali per 4.008.675 byte nella PWA di prova. 77 fonti e 9 documenti F01 facoltativi. Download, integrità, rimozione e riapertura senza rete verificati. |
| Aggiornamento PWA | Passaggio dalla build reale della 1.2.1-f06 (`8fc9af6`) alla 1.2.2-f06 sulla stessa origine, sostituzione della cache di base, [riapertura fuori rete](EVIDENZE_F06/Aggiornamento-PWA.png) della pratica da 506,52 € e dell’accordo di 289.744 byte. |
| Contenuto APK | Firma v2 e v3 e allineamento verificati con Android Build Tools 35.0.0. Nelle **9 prove superate** sui file estratti dall’APK, Chromium simula il canale di salvataggio Android e serve le fonti dalle copie locali. Verificati 13 schermi, PDF, Excel, JSON, iCalendar, GPS, zona, archiviazione e controllo delle 86 impronte. |

### Prova di aggiornamento

La cache iniziale della PWA è passata da `22390165c6cc9527` a `160841cf47150d6d`. Dopo l’aggiornamento resta una sola versione dell’interfaccia. La verifica aggiuntiva PWA-02 parte dalla 1.2.1 in un profilo pulito. Dall’interfaccia si salvano tre pratiche con Area 1, 52 m² e rendita 1.200,00 €. Si aggiorna alla 1.2.2 sullo stesso indirizzo, si disabilita la rete e si riaprono le pratiche. Le risposte a rinuncia, residenza e dichiarazione IMU restano rispettivamente «No, Sì, No», tre risposte non compilate e «Sì, No, Sì». Solo creando una nuova pratica si trovano i tre «Sì» iniziali. MF-18 verifica anche le 64 combinazioni di risposte, comprese le ipotesi e le voci non compilate, nel passaggio attraverso il backup.

### Riscontri sull’esecuzione

**Percorso offline 6+2**. Nella 1.2.2 tutte le 54 prove sono riuscite al primo giro. Nella prima esecuzione completa della 1.2.1 erano riuscite 49 prove su 50. Su PC il titolo di Uffici non è apparso nei cinque secondi attesi dopo il passaggio da Documenti. Cinque repliche consecutive del percorso intero e dodici aperture dirette di Uffici in modalità offline sono riuscite. L’ultima esecuzione completa ha incluso di nuovo il percorso su PC e su Android simulato, mantenendo lo stesso limite di attesa. La causa del primo episodio resta da accertare. Le ripetizioni diagnostiche non sono sommate al totale.

**Anomalia corretta nella 1.2.0**. Cambiando velocemente il Comune nella sezione Uffici, il caricamento tardivo della carta poteva usare la mappa Leaflet già chiusa. Un’esecuzione della suite ha registrato l’errore su PC. F06-U lo ha riprodotto ritardando l’immagine su PC e Android simulato. Ora il cambio filtro annulla la richiesta e scollega il vecchio gestore dell’immagine. Le due ripetizioni mirate e l’intera suite sono superate. Anche i riferimenti dei test ai pulsanti rimossi sono stati aggiornati.

**Android virtuale**. AVD-01 ha aggiornato Affitti · F06 su Android 15 x86_64 tramite `adb install --no-streaming -r` dalla 1.2.1-f06 alla 1.2.2-f06. Il gestore dei pacchetti ha restituito Success. Il registro di sistema conferma la sostituzione del pacchetto e `dumpsys package` rileva il codice 10. La firma è la stessa. Vedi i [riscontri di sistema](EVIDENZE_F06/Android15-riscontro.txt).

**AVD-02 · Avvio non superato nell’emulatore.** La copia installata ha la stessa impronta del file consegnato. Il processo di visualizzazione WebView 124 si è interrotto prima della panoramica con SIGTRAP. L’app ha mostrato il [messaggio di recupero](EVIDENZE_F06/Android15-WebView.png). L’arresto corrisponde allo stesso punto della libreria già registrato con la 1.1.1, la 1.2.0, la 1.2.1 e con l’app di controllo di Chromium nell’ambiente virtuale senza accelerazione hardware. È un limite riproducibile anche fuori da Pinerolo Affitti. Non è accertato l’esito su dispositivo fisico con la 1.2.2. Le 69 immagini nel browser sono distinte da questa schermata nativa.

I cinque percorsi principali partono dalla schermata iniziale vuota, senza inserimenti diretti nel modello o nel database. Il test immette i dati attraverso i controlli dell’interfaccia. I cinque profili sintetici hanno dati di prova espliciti, tra cui il civico 12 e una rendita di 1.200,00 €. Sono distinti dal caso F06-C privo di civico e rendita. Il percorso P6 prosegue a rete disattivata dopo l’installazione. Tutti arrivano alla scelta della durata, ai moduli, alla mappa degli uffici, alle spunte, al file calendario e alla riapertura della pratica.

| Percorso | Profilo di collaudo | Canone di prova | Evidenza mobile |
|---|---|---:|---|
| P3 | Non arredato | 392,40 € | [320 px](EVIDENZE_F06/3-2_320_07-scheda.png) |
| P4 | Arredo completo e acquisti | 450,28 € | [360 px](EVIDENZE_F06/4-2_360_07-scheda.png) |
| P5 | Nuova costruzione | 459,11 € | [390 px](EVIDENZE_F06/5-2_390_07-scheda.png) |
| P6 | Ristrutturazione | 450,61 € | [430 px](EVIDENZE_F06/6-2_430_07-scheda.png) |
| PL | Libero e APE sconosciuto | 1.000,00 € | [390 px](EVIDENZE_F06/4-4_390_07-scheda.png) |

Le schermate con prefisso `5-2_390_` documentano l’intero percorso, dall’[inizio](EVIDENZE_F06/5-2_390_00-inizio.png) al [ripristino](EVIDENZE_F06/5-2_390_11-ripristino.png). I controlli misurano scorrimento orizzontale, sovrapposizioni, tagli di testo e unità. Le immagini con suffisso `tastiera` usano focus sul campo decimale e area visibile ridotta a 365 px di altezza. Simulano lo spazio occupato dalla tastiera. Su un telefono restano da verificare apertura, tastiera, Indietro, TalkBack, GPS e selettore dei file.

La prova [F06-O](EVIDENZE_F06/Ottimizzatore-netto.png) conserva la regressione sull’apertura dei suggerimenti sotto la soglia per le dotazioni superiori, corretta nella 1.1.1. Su 76,50 m² in Centro, classe C, senza arredi, con due mensilità di deposito e rendita di 670,50 €, il solo recesso libero aumenta il massimo di **8,04 € al mese** e il netto di **86,84 € annui**. Il confronto sottrae le due cedolari arrotondate separatamente. Le prove APK-06–09 ripetono il percorso sugli asset firmati a 320, 360, 390 e 430 px, controllano le opzioni sulle firme e verificano che le condizioni salvate restino invariate.

## Cartografia e riservatezza

La scelta rimane soltanto manuale. L’Allegato 0 resta visibile con Centro rosso, Semicentro blu e Periferia grigia. Né GPS, né coordinate, né tocco, né risultati della ricerca inseriscono o suggeriscono una zona. La [carta con punto](EVIDENZE_F06/5-2_390_01-zona.png) mantiene l’avvertenza sugli scarti di 80–120 m misurati da Opus e sul margine prudenziale di 150 m. Un caso al confine richiede conferma del Comune o di un firmatario.

L’indice locale usa 360 vie e 8.293 numeri dell’[estratto ANNCSU del 28/01/2025 distribuito da onData](https://github.com/ondata/archivio_anncsu/tree/main/output). Il file di Pinerolo non offre una posizione verificabile per ogni civico. Per i punti disponibili in rubrica l’app indica se ha localizzato l’edificio o solo la via. Negli altri casi si può toccare la carta o richiedere la ricerca online. Solo la richiesta esplicita invia l’indirizzo a Photon di komoot su dati OpenStreetMap. F06-Z usa risposte controllate sia valide sia di errore. Nelle prove precedenti il proxy della rete di collaudo ha rifiutato la connessione al servizio dal vivo con un errore 403. Nella 1.2.2 la verifica dal vivo resta aperta. I risultati fuori Comune vengono scartati. Non è stato svolto un nuovo controllo HTTP completo dei siti istituzionali.

Le pratiche restano nell’archivio IndexedDB locale. L’importazione verifica la struttura, conserva le informazioni e le vecchie spunte, distingue i valori predefiniti ambigui e richiede di ricontrollare le combinazioni incoerenti. Un vecchio deposito a zero senza rinuncia esplicita e un APE predefinito assente sono trattati come da confermare. Si conserva il riepilogo delle percentuali precedenti. L’anteprima aggiorna la precedente F06 e resta separata dalla versione stabile 1.0.0. Per trasferire una pratica dalla stabile o dalla PWA occorre il backup JSON. Nessun dato del dispositivo viene pubblicato.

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
| A-11 | Test storico della detrazione giovani su quattro periodi compreso il primo parziale. Funzione esclusa dalla guida. |
| A-12 | Pacchetti separati, nessun download iniziale dell’archivio. |
| A-13 | Verifica del vincolo di pubblicazione solo da main. Nessun deploy richiesto per l’APK. |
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

Per ottenere la build precedente compilare in una cartella separata `8fc9af6` con `npm ci` e `npm run build`. Per i riferimenti indipendenti usare [gli script F05 di Opus](https://github.com/giacomo84github/PINEROLO_AFFITTI/tree/a018a29b08487acdeb21e9e847391996983f4bf1/COLLAUDO_F05/prove_f05) con la cartella `src` della F06, mantenendo i percorsi relativi. Eseguire `node COLLAUDO_F05/prove_f05/f05.mjs` e `node COLLAUDO_F05/prove_f05/fuzz_f05.mjs`. Le vecchie prove browser di Opus dipendono dalla precedente interfaccia. Per il nuovo percorso valgono le prove Playwright nel ramo, distinte dal riscontro indipendente del motore.

## Versione consegnata

**Affitti · F06**, versione `1.2.2-f06`, codice 10, pacchetto `io.github.giacomo84github.pineroloaffitti.anteprima`. Il file firmato è consegnato solo in chat. Per aggiornare, salvare una copia JSON di ogni pratica e aprire l’APK senza disinstallare l’anteprima. Archivio privato e firma restano fuori dal repository.

Impronta SHA-256 di `Pinerolo-Affitti-F06-1.2.2.apk`

```text
9af7f0ba8f65cf73c9d15f5874ee019ee85c98883e56f10019fef3fb48c5c98e
```

La pubblicazione definitiva richiede la prova sul telefono del proprietario e una successiva autorizzazione esplicita.
