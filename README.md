# Pinerolo Affitti

Applicazione web installabile per simulare una locazione abitativa intera a Pinerolo in cedolare secca. Confronta 3+2, 4+2, 5+2, 6+2 e 4+4. Le simulazioni non sostituiscono l’attestazione delle associazioni firmatarie.

## Uso

- All’apertura trovi l’esempio della fase F01. Seleziona **Nuova pratica** per partire da dati vuoti.
- In **Immobile e zona** scegli manualmente **rossa** (1, Centro), **blu** (2, Semicentro) o **grigia** (3, Periferia). La carta, le coordinate e il GPS sono indicativi. Il punto sulla carta non cambia la scelta.
- Inserisci le misure e le dotazioni. Verifica le maggiorazioni e i requisiti documentali. In **Canoni** puoi specificare un valore al metro quadrato o verificare una proposta per ogni durata.
- Compila **Imposte e residenza** e **Confronto**. Verifica l’anno fiscale, le ipotesi e le voci escluse prima di usare i risultati.
- Usa **Salva** per mantenere la pratica sul dispositivo. **Le mie pratiche** permette di riaprirla, cancellarla o importare un JSON. **Esporta** produce PDF, Excel e backup JSON. Il calendario iCalendar è nello scadenzario.
- Per l’installazione su Android usa Chrome, menu **Aggiungi a schermata Home**, poi **Installa**. Su PC usa l’icona di installazione in Chrome o Edge. Attendi **Disponibile offline** prima di scollegarti. I dati personali risiedono in IndexedDB nel browser, senza cifratura applicativa. I file esportati contengono dati personali.

Il [rapporto F02](RAPPORTO_F02.md) riporta i risultati, i limiti e le istruzioni di pubblicazione.

## Sviluppo e collaudo

Usa Node.js 24 e npm. Dalla radice del repository esegui le seguenti istruzioni.

```sh
npm ci
npm test
npm run build
npx playwright install chromium
npm run e2e
npm run preview
```

Per usare Chromium di sistema su Linux esegui `CHROMIUM=/usr/bin/chromium npm run e2e`. Per lo sviluppo interattivo esegui `npm run dev`. Il service worker viene generato solo nella build di produzione. Non aprire il file HTML direttamente dal disco.

## Documentazione di progetto

| Documento | Contenuto |
|---|---|
| [DOCUMENTAZIONE/RAPPORTO_F01.md](DOCUMENTAZIONE/RAPPORTO_F01.md) | Rapporto di sintesi della fase F01 |
| [DOCUMENTAZIONE/SPECIFICA_FUNZIONALE.md](DOCUMENTAZIONE/SPECIFICA_FUNZIONALE.md) | Modello di calcolo e requisiti funzionali della PWA |
| [DOCUMENTAZIONE/MATRICE_REGOLE_NORMATIVE.tsv](DOCUMENTAZIONE/MATRICE_REGOLE_NORMATIVE.tsv) | Regole normative con fonte e grado di certezza |
| [DOCUMENTAZIONE/MATRICE_COMBINAZIONI.tsv](DOCUMENTAZIONE/MATRICE_COMBINAZIONI.tsv) | Tutte le combinazioni di durata, subfascia, maggiorazioni e zone |
| [DOCUMENTAZIONE/OBBLIGHI_E_SCADENZE.md](DOCUMENTAZIONE/OBBLIGHI_E_SCADENZE.md) | Adempimenti, scadenze, sanzioni e documenti |
| [DOCUMENTAZIONE/CASI_TEST.md](DOCUMENTAZIONE/CASI_TEST.md) | Casi di prova per il collaudo |
| [DOCUMENTAZIONE/QUESTIONI_NORMATIVE_APERTE.md](DOCUMENTAZIONE/QUESTIONI_NORMATIVE_APERTE.md) | Interpretazioni dubbie con impostazioni predefinite e alternative |
| [DOCUMENTAZIONE/ELENCO_UFFICI.json](DOCUMENTAZIONE/ELENCO_UFFICI.json) | Uffici e associazioni competenti, con recapiti e coordinate |
| [DOCUMENTAZIONE/FONTI_NORMATIVE.md](DOCUMENTAZIONE/FONTI_NORMATIVE.md) | Fonti e inventario della cartella `FONTI/` |

La cartella `FONTI/` contiene i documenti ufficiali pubblici acquisiti (Accordo territoriale 2024 e allegati, testi normativi vigenti, Gazzetta Ufficiale, atti IMU del Comune, MEF, Agenzia delle Entrate).

Le coordinate degli uffici sono © contributori di OpenStreetMap (ODbL 1.0).
