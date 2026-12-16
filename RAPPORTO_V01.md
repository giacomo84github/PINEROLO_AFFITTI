# Pinerolo Affitti · Integrazione della variazione V-01

La regola del 16/12/2026 vale per l’app e per i documenti scaricabili. Il commit `84e4479` integra i sette file aggiornati da Opus in [a018a29](https://github.com/giacomo84github/PINEROLO_AFFITTI/commit/a018a29b08487acdeb21e9e847391996983f4bf1). I nove file di `DOCUMENTAZIONE/` coincidono integralmente con quel commit. Restano invariati gli identificativi delle 105 regole, delle 25 questioni (22 aperte) e dei 125 casi di prova. La matrice delle 12.288 combinazioni è identica alla versione F04.

## Come scegliere la zona

In **Immobile e zona** consulta la carta dell’Accordo e premi il pulsante **Area 1 rossa** per il Centro, **Area 2 blu** per il Semicentro o **Area 3 grigia** per la Periferia. Il GPS mostra la posizione del dispositivo. Usalo se sei presso l’immobile. Il tocco sulla carta e le coordinate spostano il punto, senza cambiare la zona. La scelta si può annullare.

La carta e il punto sono indicativi. Il collaudo F03 ha rilevato scarti di 80–120 m. I 150 m sono un margine prudenziale. In caso di dubbio lascia vuota la zona e chiedi conferma al Comune o a un’associazione firmataria. Q-05 resta aperta per la mancata pubblicazione dell’elenco viario.

## Verifiche sulla zona

| Caso F01 aggiornato | Risultato osservato |
|---|---|
| TC-ZON-01 | Con 80,40 m² e una proposta di 400,00 € al mese, senza zona tutti i concordati segnalano E-ZONA. Nessun intervallo, canone, proiezione o bozza dell’Allegato 8. Il 4+4 rimane calcolabile. |
| TC-ZON-02 | GPS simulato all’ospedale, coordinate e tocco sulla carta spostano solo il punto. Nessuna proposta di zona o avviso di confine. |
| TC-ZON-03 | In Area 2 il massimo base del caso è 4,50 €/m² e il canone è 455,87 € al mese. Spostare o cancellare il punto mantiene la scelta. Annullarla ripristina E-ZONA. |

L’app legge R-ZON-02 e Q-05 direttamente dalle fonti F01. L’assenza di una scelta viene salvata come `null`. Le pratiche precedenti con zona zero restano senza zona anche dopo l’importazione o la riapertura. Le 22 prove geometriche storiche usano un classificatore isolato nella cartella dei test, escluso dall’app.

## Riscontri dopo il collaudo F05

| Ambito | Esito |
|---|---|
| Node.js 22 e 24 | 170/170 per versione, inclusi i 125 casi F01 e il confronto con la matrice delle combinazioni. |
| Produzione | Build riuscita. Il catalogo delle 77 fonti è riproducibile con `python scripts/fonti.py`. |
| Chromium | 18/18 prove, 9 su PC e 9 su Android simulato. Compresi salvataggio senza zona, ripristino di un backup F04, contenuto di R-ZON-02 e Q-05 e collegamenti con `+`. |
| Prove indipendenti Opus | 22/22 sonde F05, nessuna differenza su 20.000 pratiche e 26.298 combinazioni di decorrenza e durata. |
| Offline | 22 risorse iniziali per circa 4,1 MB. Nessun download automatico delle fonti. Dopo il download facoltativo, 86/86 documenti verificati con SHA-256. Dopo la rimozione le copie risultano indisponibili e i calcoli funzionano. |

Sono stati rieseguiti gli [script F05 di Opus](https://github.com/giacomo84github/PINEROLO_AFFITTI/tree/59cfae3c6eae355a9b96d7b41411766997accfb1/COLLAUDO_F05/prove_f05) con Chromium di sistema. In `f05_browser.cjs` la prova F05-OFF-06 cerca 506,52 € in **Regole e fonti** e restituisce un falso negativo già descritto nel [rapporto F05](https://github.com/giacomo84github/PINEROLO_AFFITTI/blob/59cfae3c6eae355a9b96d7b41411766997accfb1/COLLAUDO_F05/RAPPORTO_F05_OPUS.md). La ripetizione F05-OFF-06b in **Panoramica** supera il controllo. Tutte le 13 sezioni si aprono offline.

## Residui e pubblicazione

- **R-01**. Il collegamento MEF che restituiva 404 ora apre il [portale del Dipartimento delle Finanze](https://www.finanze.gov.it/) indicato nel PDF. L’app riporta il titolo da cercare e conserva il PDF locale. Opus ha verificato il portale con esito HTTP 200. Il proxy di questo ambiente ha impedito una nuova verifica HTTP e la conferma di un collegamento diretto al documento.
- **R-02**. Risolto. I percorsi con `3+2.pdf`, `3%2B2.pdf` e `3%2b2.pdf` restituiscono offline lo stesso PDF con stato 200 e impronta identica. La rimozione della copia vale anche per le varianti codificate.
- **R-03**. Risolto con la V-01. Chi aveva scaricato la documentazione F01 può aggiornare i file variati in **Regole e fonti → Fonti offline**. Le copie con impronta invariata vengono conservate.
- Restano da verificare installazione su un telefono Android fisico e uso con TalkBack. Le ipotesi e le esclusioni fiscali del [rapporto F04](RAPPORTO_F04.md) restano valide.
- Il [workflow](.github/workflows/pages.yml) esegue le verifiche sulla PR. Il deploy è riservato a `main` e richiede **GitHub Actions** come sorgente di Pages. Le [istruzioni](README.md) descrivono uso, installazione e pubblicazione.
