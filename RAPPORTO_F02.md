# Rapporto F02 · Pinerolo Affitti

## Consegna

PWA statica in italiano, con React, Vite, Leaflet e calcoli in Decimal.js. Il browser gestisce i dati personali in IndexedDB. Nessun servizio applicativo o database remoto. Il pacchetto di produzione comprende le fonti originali F01, la mappa, gli uffici, le librerie e i caratteri necessari. La guida operativa è nel [README](README.md).

L’app copre la locazione abitativa intera a Pinerolo in cedolare secca. Sono escluse le locazioni parziali, transitorie, turistiche e per studenti, le sublocazioni, i locatori professionali e gli immobili non abitativi. L’utilizzatore verifica che il locatore sia persona fisica titolare del diritto e che sussistano i requisiti documentali. L’app non presenta dichiarazioni, non registra contratti e non certifica canoni.

## Uso e interpretazione

1. Aprire una nuova pratica, indicare stipula, decorrenza, immobile, rendite e quote. Selezionare manualmente la zona rossa, blu o grigia. Per simulare un’altra quota modificare la quota in esame e le restanti quote.
2. Inserire superfici nette e dotazioni effettive. L’elemento 20 richiede conferma manuale della distanza di 800 m. Usare le date, le spese e le clausole reali. Confermare solo documentazione e attestazioni disponibili.
3. In Canoni scegliere la durata, il valore unitario e l’eventuale proposta. Il minimo teorico esclude le maggiorazioni facoltative. Il massimo usa i massimali selezionati e limita la base per la spesa c. Una proposta non coerente con le percentuali scelte richiede una nuova ripartizione. Le proposte eccedenti o inferiori sono escluse dal confronto e dalla bozza.
4. Controllare i requisiti fiscali, la residenza, l’anno e le ipotesi economiche. Gli importi sono simulazioni. “Verificato” indica controlli interni superati per il libero. “Condizionato” segnala prerequisiti o verifiche mancanti. “Interpretativo” richiede conferma esterna anche a parità di importo tabellare. Per i concordati l’aliquota della cedolare del 10% è un’ipotesi subordinata ai requisiti. Senza attestazione l’app esclude l’agevolazione IMU per impostazione predefinita.
5. Le 25 schede Q-01–25 e le 105 regole si consultano in Regole e fonti. Le alternative operative sono nelle schede o nelle schermate collegate. Le questioni informative riportano testi, divergenze e autorità competenti. Le opzioni si salvano insieme alla pratica. Le verande valgono zero per prudenza secondo il §4.2, con opzione 0,25 secondo Q-12. Per 6d e 23 si segue TC-PUN-08. La data di deposito 22/01/2025 è modificabile in Q-04 per la discrepanza con il 23/01/2025.
6. Inserire la registrazione effettiva per ottenere le comunicazioni correlate. Esportare l’agenda in formato ICS. Le date fiscali slittano al primo lavorativo, le comunicazioni civili riportano l’avviso di festività. Verificare sempre variazioni di legge, proroghe annuali, scadenze locali e importi F24.
7. Salvare la pratica. Il PDF riepiloga la simulazione e, quando applicabile, include una bozza per l’Allegato 8. L’Excel contiene valori numerici e proiezioni. Per riprendere la modifica su un altro dispositivo usare il JSON. Non caricare queste esportazioni su GitHub.

## Collaudo eseguito

| Controllo | Esito |
|---|---|
| Casi Opus | 125 su 125 superati, identità degli ID verificata contro CASI_TEST.md |
| Altri controlli Node | 30 su 30 superati, inclusi 22 punti geografici e verifica SHA-256 delle 77 fonti |
| Prodotto cartesiano | 12.288 chiavi distinte, 6.144 valide e 6.144 respinte, più una riga 4+4 |
| Calcolo per 100 m² | Estremi verificati per tutte le 18.432 coppie combinazione valida e zona. Verificate anche le esclusioni e le percentuali delle righe non valide |
| Browser | 4 prove Playwright superate in Chromium, PC 1366×900 e Android simulato 390×844, sotto il percorso del progetto Pages |
| Modalità offline | Ricarica senza rete anche da una schermata interna, carta, selezione colori, archivio, consultazione ed esportazioni |
| Nuova pratica | Inserimento, calcolo, scaricamento e ripristino JSON su entrambi i formati |
| Esportazioni | Riapertura indipendente del PDF e della cartella XLSX di nove fogli dell’esempio con PyMuPDF e openpyxl |
| Build e dipendenze | Build completata, 102 risorse offline per circa 36 MB. npm audit sulle dipendenze di produzione senza vulnerabilità note al momento del controllo |

Con i dati di TC-RED-01, rendita di 600 € e nessuna spesa, il 3+2 produce 506,52 € mensili e 5.107,54 € netti annui. Il 4+4 a 650 € produce 5.133,84 €. Il pareggio è 647,23 € mensili.

## Cartografia e limiti residui

- La scelta manuale prevale. Area 1 rossa, Area 2 blu, Area 3 grigia per il territorio comunale rimanente. Nella carta originale quest’ultimo non è colorato. Un punto esterno al comune genera un errore, il punto può essere cancellato. GPS e tocco sulla carta non sovrascrivono la selezione.
- [GeoJSON](public/zone.geojson) con tre nuclei rossi, cinque blu e confine comunale ISTAT 2026 via [geojson-italy](https://github.com/openpolis/geojson-italy) (CC BY). L’Area 3 si ottiene escludendo le aree evidenziate. [Generatore](scripts/cartografia.py) e [punti di prova](test/zone.json). I pixel dei test si riferiscono alla panoramica larga 1.800 pixel. L’algoritmo individua i colori del raster, esclude legenda e foto, trasforma i vertici in WGS84 e misura la distanza dai bordi.
- Dieci riferimenti stradali da tracciati su OpenStreetMap via [PiedeMove](https://github.com/LucaCraft89/piedemove), concentrati nel centro e a est. Scarto quadratico medio affine 17,96 m, 30,82 m in validazione per esclusione di un punto alla volta. La correzione locale interpola i riferimenti. **Precisione indipendente di 5 m non raggiunta**. I 22 controlli, di cui 10 entro 25 m, sono regressioni automatiche. Manca la verifica di due persone. Anche oltre 25 m chiedere conferma in caso di dubbio. Gli uffici hanno precisione variabile, talvolta solo a livello di strada. © contributori OpenStreetMap, ODbL 1.0.
- Non sono stati verificati un telefono fisico, l’installazione tramite interfaccia del sistema operativo, il GPS reale, i servizi esterni o la piena conformità WCAG con tecnologie assistive. La mappa stradale online è facoltativa. Può comunicare IP e zona visualizzata al fornitore. Le indicazioni stradali aprono un servizio esterno.
- Dati normativi alla data F01 del 15/12/2026. Per gli anni non verificati si ripetono le ultime aliquote o si usano quelle inserite, con avviso. Restano da verificare i rinvii ai testi unici dal 2027, l’elenco viario e le fonti mancanti già censite da F01.
- Le proiezioni usano gli anni solari, i giorni effettivi nei mesi spezzati per il canone, il criterio di oltre metà mese per IMU e residenza, spese medie annue e sfitto sui primi mesi locati. Il rilascio è ponderato dopo il ciclo iniziale completo. I nuovi canoni concordati sono ipotesi dell’utente. Il netto di competenza precede le perdite per morosità, esposte separatamente. La cassa non include il conguaglio dopo l’orizzonte. TIR per bisezione, non significativo in presenza di più cambi di segno. Il pareggio presuppone occupazione piena e base catastale non prevalente.
- La build segnala la dimensione del blocco principale e direttive React client nelle icone. Non impediscono la generazione. L’aggiornamento dei parametri richiede verifica delle fonti, nuova build e aggiornamento della cache. Il comando `python3 scripts/fonti.py` verifica l’inventario e rigenera catalogo, elementi e impronte.

## GitHub Pages

Il repository è pubblico. La build statica è compatibile con GitHub Pages gratuito. In **Settings → Pages → Build and deployment** selezionare **GitHub Actions**. Il flusso di verifica esegue test, build e prove su Chromium. La distribuzione è limitata a `main`, dopo integrazione o avvio manuale da quel ramo. Questa consegna non effettua il merge né attiva il sito. Il percorso previsto è `/PINEROLO_AFFITTI/`. Dopo il primo rilascio verificare installazione e riapertura in modalità aereo sul dispositivo Android di destinazione.
