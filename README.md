# Pinerolo Affitti

Applicazione web installabile per simulare una locazione abitativa intera a Pinerolo in cedolare secca. Confronta 3+2, 4+2, 5+2, 6+2 e 4+4. Le simulazioni non sostituiscono l’attestazione delle associazioni firmatarie.

## Uso

- All’apertura trovi l’esempio della fase F01. Seleziona **Nuova pratica** per partire da dati vuoti.
- In **Immobile e zona** consulta la carta ufficiale. Se sei presso l’immobile, **GPS** mostra la posizione del dispositivo. Puoi anche inserire le coordinate o toccare la carta per spostare il punto. I confini digitalizzati e il punto sono indicativi.
- Premi uno dei tre pulsanti per scegliere **Area 1 rossa** (Centro), **Area 2 blu** (Semicentro) o **Area 3 grigia** (Periferia). Con **Annulla scelta della zona** puoi rimuovere la selezione. Se hai dubbi, lascia la zona vuota e chiedi conferma al Comune o a un’associazione firmataria.
- Senza zona, i quattro concordati restano sospesi con errore **E-ZONA**, anche se indichi un canone proposto. Il 4+4 è indipendente dalla zona e può avere stipula precedente al 2025. Le simulazioni fiscali partono dal 2025.
- Inserisci le misure e le dotazioni. Per il secondo servizio (14) indica prima quello completo (13). Per gli altri (15) servono sia 13 sia 14. Verifica le maggiorazioni e i requisiti documentali. In **Canoni** puoi specificare un valore al metro quadrato o verificare una proposta per ogni durata.
- Compila **Imposte e residenza** e **Confronto**. Verifica l’anno fiscale, le ipotesi e le voci escluse prima di usare i risultati.
- Usa **Salva** per mantenere la pratica sul dispositivo. **Le mie pratiche** permette di riaprirla, cancellarla o importare un JSON. **Esporta** produce PDF, Excel e backup JSON. Il calendario iCalendar è nello scadenzario.
- Per l’installazione su Android usa Chrome, menu **Aggiungi a schermata Home**, poi **Installa**. Su PC usa l’icona di installazione in Chrome o Edge. Attendi **Disponibile offline** prima di scollegarti. I dati personali risiedono in IndexedDB nel browser, senza cifratura applicativa. I file esportati contengono dati personali.

## Documenti offline e aggiornamenti

La prima installazione salva circa 4,1 MB per interfaccia, carta indicativa, calcoli ed esportazioni. In **Regole e fonti → Fonti offline** puoi scaricare le 77 fonti (29,8 MB) e, separatamente, i 9 documenti F01 (3,0 MB). Per un singolo file usa **Scarica offline** accanto al nome nell’archivio. I collegamenti ai siti ufficiali richiedono la connessione.

Resta nella sezione fino a download completato. Se interrompi, riprendi dai file mancanti. Puoi rimuovere le copie in qualsiasi momento senza perdere le pratiche. Gli aggiornamenti conservano le copie facoltative con la stessa impronta. Chi aggiorna da F02 deve scegliere nuovamente i documenti da mantenere.

Dopo l’aggiornamento alla [variazione V-01](RAPPORTO_V01.md), riapri **Fonti offline** e scarica di nuovo i documenti F01 modificati che vuoi leggere senza connessione. I backup JSON precedenti restano importabili. Lo zero delle pratiche senza zona viene convertito in `null`.

Il [rapporto F04](RAPPORTO_F04.md) descrive le 14 anomalie, i test e i limiti fiscali e cartografici al termine di quella fase. Il [rapporto F02](RAPPORTO_F02.md) documenta la versione iniziale.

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

## Pubblicazione su GitHub Pages

In **Settings → Pages → Build and deployment → Source** seleziona **GitHub Actions**. Il [workflow](.github/workflows/pages.yml) verifica le pull request verso `main`. Pubblica la cartella `dist` solo da `main`, dopo il superamento dei controlli, con il percorso `/PINEROLO_AFFITTI/`. La selezione della sorgente da sola non pubblica la pull request.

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
