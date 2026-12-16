# RAPPORTO F01 — Analisi normativa, matematica e funzionale

Progetto: PINEROLO_AFFITTI. PWA per la locazione abitativa nel Comune di Pinerolo (cedolare secca; contratti 4+4, 3+2, 4+2, 5+2, 6+2).
Fase: F01, chiusa il 15/12/2026. Ramo: `opus/f01-normativa`.
Fase successiva: F02, sviluppo a cura di Codex. Questa fase non ha prodotto codice applicativo.

---

## 1. Consegne

| File | Contenuto |
|---|---|
| `DOCUMENTAZIONE/FONTI_NORMATIVE.md` | Gerarchia delle fonti, elenco ragionato, fonti mancanti, inventario SHA-256 dei 77 file in `FONTI/` |
| `DOCUMENTAZIONE/SPECIFICA_FUNZIONALE.md` | Modello di calcolo completo (zone, superfici, punteggi, valori, maggiorazioni, cedolare, IMU, detrazioni, residenza, attestazione, redditività), requisiti della PWA, codici di errore, struttura dati, legenda della matrice |
| `DOCUMENTAZIONE/MATRICE_REGOLE_NORMATIVE.tsv` | 105 regole con formula, condizioni, incompatibilità, fonte, grado di certezza, interpretazione adottata e collegamenti a questioni e test |
| `DOCUMENTAZIONE/MATRICE_COMBINAZIONI.tsv` | 12.288 combinazioni per i concordati (6.144 ammissibili) più il 4+4. Per ciascuna: €/mq minimi e massimi per zona e parametri fiscali |
| `DOCUMENTAZIONE/ELENCO_UFFICI.json` | 33 uffici e associazioni con indirizzi, recapiti, orari (quando pubblicati), competenze, coordinate con precisione e licenza ODbL |
| `DOCUMENTAZIONE/OBBLIGHI_E_SCADENZE.md` | Obblighi per fase, sanzioni, algoritmo delle date con esempio completo, documenti, calendario annuale |
| `DOCUMENTAZIONE/CASI_TEST.md` | 125 casi di prova con risultati attesi esatti, suddivisi in superfici, punteggi, canone, errori, cedolare, IMU, detrazioni, date, redditività, matrice e zone |
| `DOCUMENTAZIONE/QUESTIONI_NORMATIVE_APERTE.md` | 25 questioni: 1 risolta, 2 parzialmente risolte. Ciascuna ha un'impostazione predefinita prudente e un'alternativa configurabile |
| `FONTI/` | Testi ufficiali: Accordo con tutti gli allegati; 12 atti normativi Normattiva (AKN, vigenti al 15/12/2026); GU (CIPE 87/2003, DM 16/01/2017); atti IMU del Comune; prospetti e indicazioni MEF; prassi e modelli AE; copie testuali delle pagine web; ritagli cartografici |

---

## 2. Esiti principali (disposizioni certe)

1. **Cedolare al 10% per i concordati.** Pinerolo è tra i comuni ad alta tensione abitativa (delibera CIPE 87/2003, Allegato A, Piemonte; verificato sulla scansione della GU 40/2004). Il 4+4 libero sconta il 21%.
2. **IMU 2026.**
   - Concordato: 0,48% con riduzione al 75%, cioè 0,36% effettivo.
   - Libero: 1,02%.
   - Per il 2026 restano valide le aliquote 2025 (prospetto MEF ID 741), perché non è stato pubblicato un prospetto 2026. Lo confermano le indicazioni MEF sul saldo 2026 e il regolamento comunale (art. 14 c. 2).
   - Lo 0,48% vale solo per abitazioni interamente locate e per le pertinenze nei limiti dell'abitazione principale. Richiede la dichiarazione sostitutiva comunale e la certificazione firmata da due associazioni.
3. **Canone concordato.**
   - Valori da 1,50 a 5,30 €/mq/mese secondo durata, zona e subfascia.
   - Le durate 4+2, 5+2 e 6+2 aggiungono +0,10 €/mq per anno sui massimi.
   - Le maggiorazioni percentuali b)–j) arrivano fino a +60% (massimo teorico ammissibile). La riduzione obbligatoria è del −5% per le classi F, G e NC.
   - La maggiorazione a) è una trasformazione della superficie (×1,30, ×1,25, ×1,20, minimo 80,40 mq).
4. **Incompatibilità certe:**
   - h) con i);
   - b) con d) positiva;
   - j) solo con P ≥ 8 e N ≥ 9, quindi solo in subfascia 1;
   - h) e i) escludono l'elemento 17;
   - alternatività delle sottovoci 1, 4, 5 e 7.
5. **Durate.**
   - Concordati: X + 2 anni di proroga di diritto, poi rinnovi taciti biennali (interpretazione autentica dell'art. 19-bis DL 34/2019).
   - 4+4: 4 anni + 4 anni.
6. **Adempimenti.**
   - Registrazione entro 30 giorni (codice RLI L1 o L2), comunicazione al conduttore e all'amministratore entro i 60 giorni successivi.
   - Residenza del conduttore entro 30 giorni dalla registrazione.
   - Dichiarazione IMU e sostitutiva entro il 30/06 dell'anno successivo. La dichiarazione IMU è solo telematica dal D.Lgs. 147/2026, nuovo c. 768-bis.
7. **Detrazioni del conduttore.**
   - Concordato: 495,80 / 247,90 €.
   - Qualsiasi contratto: 300 / 150 €.
   - Giovani tra 20 e 31 anni non compiuti: fino a 2.000 €.

## 3. Interpretazioni dubbie (sintesi)

Le scelte che incidono di più sul canone o sulle imposte sono:

- Q-02: attestazione da una o due organizzazioni. Impostazione predefinita: due.
- Q-05: zone senza elenco viario. La mappa va digitalizzata. *(Superato dalla variazione V-01 del 16/12/2026: zona a selezione manuale, vedi sotto.)*
- Q-06: base e discontinuità della maggiorazione a).
- Q-07: elemento 6 e regola k).
- Q-08: elemento 17 e lettera e).
- Q-15: residenza del conduttore come condizione dello 0,48%.
- Q-18: lettera b) con classe F/G/NC.

Per ciascuna l'app deve implementare l'impostazione predefinita prudente e l'alternativa selezionabile.

## 4. Confronto di esempio (TC-RED-01)

Immobile in Area 1, subfascia 1, S_mq 80,40, rendita 600, contratto 3+2 al massimo con +26% di maggiorazioni:

| | CON_3+2 | LIB_4+4 a 650 €/mese |
|---|---|---|
| Canone annuo | 6.078,24 | 7.800,00 |
| Cedolare | 607,82 (10%) | 1.638,00 (21%) |
| IMU 2026 | 362,88 | 1.028,16 |
| **Netto annuo** | **5.107,54** | **5.133,84** |

Il canone libero di pareggio è 647,23 €/mese.
Il concordato offre al conduttore una detrazione maggiore e una durata minima vincolante più breve (5 anni contro 8). Al locatore richiede in più l'attestazione e la dichiarazione IMU.

## 5. Limiti della fase

- **Cartografia.** La mappa ufficiale è un'immagine raster e l'elenco viario non è pubblicato. La descrizione delle zone è indicativa. La digitalizzazione dei poligoni, con verifica umana, è la prima attività di F02. *(Superato dalla variazione V-01 del 16/12/2026.)*
- **Fonti non acquisite.**
  - Risoluzione AE 31/E/2018 e nota MIT del 2018 sull'attestazione.
  - Istruzioni della dichiarazione IMU (DM 29/07/2022).
  - Sentenza Cass. 12395/2024 (citata, da verificare).
  - Orari delle associazioni (non pubblicati).
  - Elenco viario.
- **Validità temporale.** I parametri annuali (aliquote IMU dal 2027, importi delle detrazioni) vanno aggiornati ogni anno. Dal 2027 i riferimenti normativi potrebbero cambiare numerazione per effetto dei testi unici (Q-13).
- **Natura del prodotto.** Le regole riportano testi ufficiali e prassi. Non sono un parere legale o fiscale vincolante. L'attestazione delle associazioni resta necessaria.
- **Rete.** Per acquisire le fonti è stato creato un ambiente cloud personale con accesso ai soli domini istituzionali necessari (Comune di Pinerolo, Normattiva, Gazzetta Ufficiale, Agenzia delle Entrate, MEF Finanze, MIT) e a OpenStreetMap Nominatim per le coordinate.

## 6. Indicazioni per F02 (Codex)

1. Implementare il motore di calcolo come modulo puro e deterministico, in aritmetica decimale, con i parametri in file JSON versionati (`valido_dal` / `valido_al` / `fonte`).
2. Far passare **tutti** i casi di `CASI_TEST.md`, incluso il controllo incrociato sulle 6.144 righe ammissibili della matrice (TC-MAT).
3. Implementare le impostazioni predefinite e le alternative delle questioni aperte come opzioni, con un avviso nell'interfaccia.
4. Digitalizzare le zone (GeoJSON) e aggiungere almeno 20 casi di prova sulle zone, verificati da due persone. *(Superato dalla variazione V-01 del 16/12/2026.)*
5. Mostrare per ogni risultato le regole `R-…` applicate e i collegamenti alle fonti in `FONTI/`.
6. PWA offline-first, dati solo sul dispositivo, attribuzione OSM.

## 7. Verifiche eseguite

- I valori della tabella dell'All. 1 sono stati trascritti dal PDF e ricontrollati riga per riga. La matrice è generata automaticamente dagli stessi valori.
- I valori attesi dei casi di prova sono stati calcolati con un'implementazione di riferimento indipendente in aritmetica decimale e ricontrollati a mano per i casi TC-SUP-01, TC-CAN-01, TC-CED-01, TC-IMU-01..04 e TC-RED-01.
- Le date (giorni della settimana, anni bisestili, fine mese) sono state verificate con il calendario.
- I file in `FONTI/` sono stati scaricati dai siti ufficiali e controllati: i PDF sono validi e i testi estraibili. L'impronta SHA-256 di ogni file è nell'inventario.

## 7. Aggiornamento del 16/12/2026 — variazione V-01 (zona)

Dopo il collaudo F03 (anomalia A-01: scarti di 80–120 m tra la mappa digitalizzata e il territorio), le correzioni F04 e la verifica F05, il committente ha modificato la regola cartografica:

- Area 1 rossa (Centro), Area 2 blu (Semicentro), Area 3 grigia (Periferia);
- selezione della zona esclusivamente manuale;
- mappa, GPS e coordinate esclusivamente indicativi;
- nessuna zona predefinita: senza scelta i concordati non si calcolano (E-ZONA);
- eliminati il requisito di precisione di 5 m e l'avviso entro 25 m dal confine.

Il dettaglio, l'elenco dei documenti aggiornati e il testo originario sono nella Specifica, §16. I punti di questo rapporto contrassegnati come superati restano per tracciabilità.

