# FONTI NORMATIVE — Fase F01

Progetto: PINEROLO_AFFITTI. PWA per la locazione abitativa nel Comune di Pinerolo (TO), codice catastale G674.
Ambito: solo regime della **cedolare secca**. Contratti confrontati: 4+4 (canone libero), 3+2, 4+2, 5+2 e 6+2 (canone concordato).
Data di riferimento della verifica: **15/12/2026**. I testi normativi sono stati acquisiti da Normattiva nella versione vigente a quella data (parametro `dataVigenza=20261215`).

Il documento comprende:

1. Gerarchia e criteri di affidabilità.
2. Elenco ragionato delle fonti, con indicazione di cosa disciplinano e del grado di certezza.
3. Fonti non acquisite o non verificabili.
4. Inventario dei file conservati nella cartella `FONTI/`, con impronta SHA-256.

---

## 1. Criteri

| Livello | Tipo di fonte | Uso nel progetto |
|---|---|---|
| L1 | Legge e atti aventi forza di legge, nel testo vigente da Normattiva | Regole vincolanti |
| L2 | Decreti ministeriali e delibere CIPE pubblicati in Gazzetta Ufficiale | Regole vincolanti di attuazione |
| L3 | Accordo territoriale di Pinerolo del 16/12/2024 e relativi allegati (fonte negoziale con efficacia derivante dall'art. 2 c. 3 L. 431/1998 e dal DM 16/01/2017) | Calcolo del canone, contratto tipo, attestazione |
| L4 | Atti del Comune: regolamento IMU, delibera delle aliquote, prospetto MEF, moduli | Calcolo IMU e adempimenti comunali |
| L5 | Prassi dell'Agenzia delle Entrate e del MEF: circolari, risoluzioni, schede informative, istruzioni RLI | Interpretazione amministrativa. Non vincola il giudice, ma è seguita dagli uffici |
| L6 | Giurisprudenza citata e dottrina | Solo segnalazione dei punti dubbi |
| L7 | Dati di contatto e geografici: siti istituzionali, OpenStreetMap | Elenco degli uffici |

Classificazione delle regole (colonna `certezza` di `MATRICE_REGOLE_NORMATIVE.tsv`):

- **CERTA**: testo letterale e univoco di una fonte L1–L4.
- **INTERPRETATIVA**: il testo richiede una scelta applicativa ragionevole. La scelta adottata è dichiarata.
- **DUBBIA**: le fonti sono in contrasto, oppure la lettura ammette esiti economicamente diversi. È rinviata a `QUESTIONI_NORMATIVE_APERTE.md` e l'app deve renderla configurabile.

**Principio di prudenza.** Quando il testo dell'Accordo è ambiguo, si adotta come impostazione predefinita la lettura che produce il **canone massimo più basso**. La ragione è che un canone superiore al massimo dell'Accordo rende nulla la relativa pattuizione (art. 13 c. 4 L. 431/1998) e compromette le agevolazioni fiscali.

---

## 2. Fonti acquisite

### 2.1 Accordo territoriale di Pinerolo 2024 (L3)

Pagina di origine: <https://www.comune.pinerolo.to.it/schede-informative/contratti-affitto-agevolati-accordo-territoriale-2024> (pagina modificata il 28/04/2026; copia testuale in `FONTI/01_.../pagine_web/`).

- **Accordo territoriale** firmato il 16/12/2024, valido per i contratti stipulati dal 01/01/2025. File: `00_Accordo_Territoriale_Pinerolo_2024.pdf` (19 pagine).
  - Capitolo I: contratti agevolati art. 2 c. 3 (aree, valori, metro quadro utile, durata, riparazioni, contratto tipo).
  - Capitoli II–III: contratti transitori e per studenti.
  - Capitoli IV–VIII: locazioni parziali, frazionate, grandi proprietà, enti. Sono fuori ambito.
  - Capitolo IX: maggiorazioni e riduzioni, lettere a)–k).
  - Capitolo X: disposizioni finali, attestazione di congruità, comunicazioni ai fini IMU.
- **Allegato 0 – Mappa** (`All00_Mappa.pdf`). Immagine scansionata di 14291×5079 pixel, datata dicembre 2024. Mostra l'Area 1 in rosso e l'Area 2 in blu. **L'elenco viario citato al punto A-1 non è allegato.**
- **Allegato 1** – tabella dei valori minimi e massimi in €/mq/mese per durata (3+2, 4+2, 5+2, 6+2), area (1, 2, 3) e subfascia (1, 2, 3); elenco dei 23 elementi con punteggio; riduzione del 10% dei valori minimi.
- **Allegato 2** – valori per studenti (fuori ambito).
- **Allegato 3** – contratto tipo art. 2 c. 3, riproduzione dell'Allegato A del DM 16/01/2017 con l'aggiunta dell'art. 16 sulla residenza del conduttore.
- **Allegati 4–7** – contratti transitori, per studenti e parziali (fuori ambito, conservati per completezza).
- **Allegato 8** – attestazione di congruità per i contratti art. 2 c. 3 e art. 5.
- **Allegato 9** – attestazione per i contratti parziali e frazionati.
- **Allegato 10** – ripartizione degli oneri accessori (Allegato D del DM 16/01/2017).
- **Allegato 11** – elenco dell'arredo minimo (rilevante per la maggiorazione h).
- **Elenco delle organizzazioni firmatarie** – sedi e recapiti.

Data di deposito dell'Accordo in Comune: il modulo IMU riporta 22/01/2025, la scheda IMU "novità 2025" riporta 23/01/2025. Vedi la questione aperta Q-04.

### 2.2 Normativa nazionale (L1), testo vigente al 15/12/2026, formato Akoma Ntoso da Normattiva

| File | Atto | Parti rilevanti |
|---|---|---|
| `L431_1998.akn.xml` | L. 9/12/1998 n. 431 | art. 1 (forma scritta), art. 2 c. 1 (4+4), c. 3 e c. 5 (concordato 3+2, proroga), art. 3 (diniego del rinnovo, recesso), art. 4 (convenzione nazionale), art. 8 (agevolazioni), art. 13 (registrazione, nullità, ripetizione) |
| `DLGS23_2011.akn.xml` | D.Lgs. 14/3/2011 n. 23, art. 3 | cedolare secca: aliquote 21% e 10%, sostituzione delle imposte di registro e bollo, c. 6 esclusione per l'impresa, c. 7 rilevanza ISEE, c. 11 sospensione degli aggiornamenti |
| `DL551_1988.akn.xml` | DL 30/12/1988 n. 551 | art. 1 (comuni ad alta tensione abitativa) |
| `DL47_2014.akn.xml` | DL 28/3/2014 n. 47 | art. 9 c. 2-bis (10% nei comuni colpiti da calamità) |
| `DL34_2019.akn.xml` | DL 30/4/2019 n. 34 | art. 3-bis (soppressione della sanzione per mancata comunicazione della proroga in cedolare), art. 3-quinquies (canoni non percepiti), art. 19-bis (interpretazione autentica: rinnovo tacito biennale dei concordati) |
| `DPR131_1986.akn.xml` | DPR 26/4/1986 n. 131 (TUR) | Tariffa parte I art. 5 (2%), art. 17 (termini di 30 giorni per registrazione, cessioni, risoluzioni e proroghe), art. 69 (sanzioni) |
| `TUIR_917_1986.akn.xml` | DPR 22/12/1986 n. 917 | art. 16 (detrazioni per il conduttore), art. 26 (canoni non percepiti), art. 37 (reddito minimo pari alla rendita) |
| `L160_2019.akn.xml` | L. 27/12/2019 n. 160 | commi 738–783 (IMU): 740–741 (abitazione principale), 745 (base imponibile), 748–755 (aliquote di base), 757 (prospetto), 760 (riduzione al 75% per i concordati), 761 (computo a mesi), 762 (versamenti), 767 (efficacia delle delibere), 768-bis (dichiarazione telematica) |
| `DLGS147_2026.akn.xml` | D.Lgs. 7/8/2026 n. 147 | art. 26: abroga i commi 769–770 e introduce il comma 768-bis della L. 160/2019 |
| `DLGS192_2005.akn.xml` | D.Lgs. 19/8/2005 n. 192 | art. 6 (APE nella locazione), art. 15 (sanzioni) |
| `L392_1978.akn.xml` | L. 27/7/1978 n. 392 | artt. 5 e 55 (morosità), art. 6 (successione), art. 11 (deposito), art. 9 (oneri), art. 13 (sublocazione); richiamati dal contratto tipo |
| `L311_2004.akn.xml` | L. 30/12/2004 n. 311 | art. 1 c. 346 (nullità dei contratti non registrati) |

### 2.3 Gazzetta Ufficiale (L2)

- **Delibera CIPE 13/11/2003 n. 87**, GU Serie Generale n. 40 del 18/02/2004. File: `GU_SG_040_2004-02-18_Delibera_CIPE_87-2003_pp22-35.pdf` (estratto delle pagine 22–35).
  - L'Allegato A elenca, per la Regione Piemonte, **Pinerolo** tra i comuni ad alta tensione abitativa. Il nome è stato letto sulla scansione: la riga riporta "Pinerol…" tra Pianezza e Racconigi. Il ritaglio è in `FONTI/08_.../CIPE_87-2003_AllegatoA_Piemonte_ritaglio.png`.
  - **Conseguenza (CERTA):** ai contratti concordati art. 2 c. 3 si applica la cedolare al **10%** (art. 3 c. 2 D.Lgs. 23/2011).
- **DM 16/01/2017** del Ministero delle Infrastrutture e dei Trasporti, di concerto con il MEF, GU Serie Generale n. 62 del 15/03/2017. File: `GU_SG_062_2017-03-15_completa_DM_16-01-2017_pp86-119.pdf` (fascicolo integrale; il DM occupa le pagine PDF 86–119).
  - art. 1: concordati, con c. 7 (aumento dei valori per durate superiori), c. 8 (attestazione) e c. 10 (contratto tipo).
  - artt. 2 e 3: transitori e studenti.
  - Allegato A: contratto tipo.
  - Allegato D: oneri accessori.

### 2.4 Comune di Pinerolo – IMU e uffici (L4)

- `IMU_Delibera_CC_67_2024.pdf`: delibera del Consiglio comunale n. 67 del 18/12/2024, aliquote 2025.
- `IMU_Aliquote_2025.pdf`: prospetto delle aliquote 2025. Le voci rilevanti sono 0,48% per le abitazioni locate con accordi territoriali, 1,02% per gli altri fabbricati, 1,06% per le abitazioni a disposizione e 0,76% per il comodato ai parenti di primo grado.
- `IMU_Novita_aliquote_2025.pdf`, `IMU_Aliquote_2024.pdf`: scheda informativa e aliquote dell'anno precedente.
- `IMU_Regolamento.pdf`: regolamento IMU.
  - art. 6 c. 7: locazione parziale dell'abitazione principale.
  - art. 14 c. 2: in mancanza di nuova delibera si confermano le aliquote dell'anno precedente.
  - art. 14 c. 4–5: dichiarazione sostitutiva.
  - art. 14 c. 6: riduzione al 75%.
  - art. 17: dichiarazione IMU.
- `IMU_Contratti_agevolati_info.pdf`: modulo di dichiarazione sostitutiva per l'aliquota agevolata, versione 13/01/2026. Richiede la certificazione "sottoscritta e vidimata da parte di un'Associazione degli Inquilini e di un'Associazione dei Proprietari".
- `IMU_Comunicazione_perdita_agevolazioni.pdf`: modulo per comunicare la perdita dei requisiti.
- `FONTI/03_.../Carta_servizio_tributi.pdf`: carta dei servizi dell'Ufficio Tributi.
- Copie testuali delle pagine degli uffici (Tributi, Anagrafe, URP, Protocollo, Politiche sociali e abitative), del servizio di cambio di residenza, della scheda ASLO e della notizia sui nuovi orari dei servizi demografici (luglio 2025).

### 2.5 MEF – Dipartimento delle Finanze (L4/L5)

- `MEF_Prospetto_aliquote_IMU_2025_Pinerolo_G674_ID741.pdf`: prospetto con ID 741, delibera n. 67 del 18/12/2024, pubblicato il 21/03/2025.
- Ricerche sul portale per gli anni 2024–2027 (copie testuali). **Per il 2026 e il 2027: "Non ci sono prospetti delle aliquote".**
- `MEF_Indicazioni_versamento_seconda_rata_IMU_2026.pdf`: indicazioni del MEF. *"Nel caso in cui non vi sia alcun Prospetto delle aliquote dell'IMU pubblicato per l'anno 2026 […] il versamento del saldo deve essere effettuato sulla base delle aliquote vigenti nell'anno d'imposta 2025"*.
  - Le aliquote di base si applicano solo ai comuni che **non** hanno pubblicato un prospetto per il 2025. Pinerolo lo ha pubblicato.
  - **Conseguenza:** per il 2026 restano valide le aliquote 2025, cioè 0,48% con riduzione al 75% per i concordati e 1,02% per il libero. La regola è classificata **CERTA** perché il regolamento comunale (art. 14 c. 2) e la prassi MEF coincidono. Vedi Q-01 per il 2027.

### 2.6 Agenzia delle Entrate (L5)

- Circolare 26/E del 01/06/2011: disciplina organica della cedolare secca, inclusi soggetti, opzione, revoca, comunicazione al conduttore e reddito minimo.
- Circolare 20/E del 04/06/2012: risposte a quesiti, tra cui revoca, comproprietari e rinuncia agli aggiornamenti.
- Circolare 47/E del 20/12/2012: opzione tardiva, *remissione in bonis*, contratti non registrati.
- Risoluzione 115/E del 01/09/2017: comunicazione della proroga, ravvedimento, rinuncia all'aumento.
- Risoluzione 83/E del 2013: APE e registrazione.
- Provvedimento del 19/03/2019: modello RLI.
- Modello RLI e istruzioni nella versione aggiornata al 12/11/2026, con le note sui motivi dell'aggiornamento.
- Copie testuali delle schede del sito AE:
  - cedolare secca: che cos'è, come registrare, come si sceglie, come si paga, normativa e prassi;
  - area tematica casa: cedolare, regime ordinario, risoluzione, cessione e proroga;
  - risultati di "Trova l'ufficio" per Pinerolo (servizi fiscali e pubblicità immobiliare).

### 2.7 Dati geografici (L7)

- Le coordinate degli uffici provengono da OpenStreetMap tramite il servizio Nominatim, consultato il 15/12/2026.
- © contributori di OpenStreetMap, licenza **ODbL 1.0**. L'attribuzione è obbligatoria nell'app.
- La precisione di ogni coordinata (numero civico oppure solo via) è indicata in `ELENCO_UFFICI.json`.

---

## 3. Fonti non acquisite o non verificabili (limiti della fase F01)

| Fonte | Motivo | Effetto |
|---|---|---|
| Elenco viario delle aree (Accordo, cap. I, A-1) | Non pubblicato sul sito del Comune | La zona si sceglie a mano confrontando l'immobile con la mappa; nei casi dubbi va chiesta al Comune (Q-05; variazione V-01 del 16/12/2026) |
| Mappa vettoriale o georeferenziata delle zone | Non disponibile, la mappa è un'immagine raster | Eventuali confini digitalizzati sono solo indicativi e non determinano la zona. Prima della variazione V-01 del 16/12/2026 era richiesta la digitalizzazione dei poligoni con verifica umana |
| Risoluzione AE 31/E/2018 e nota MIT del 2018 sull'attestazione per i contratti non assistiti | Non acquisite dalla rete in questa sessione | Citate solo come riferimenti da verificare (Q-02) |
| Decreto MEF 29/07/2022 e istruzioni della dichiarazione IMU | Non scaricati | Si applica il c. 768-bis (modello vigente nelle more del nuovo decreto) |
| Delibera delle aliquote IMU 2027 | Non ancora pubblicata al 15/12/2026 | Q-01 |
| Orari di apertura delle sedi delle associazioni | Non indicati in alcuna fonte ufficiale | Campo `orari` impostato a `null` con stato "da verificare" |
| Banca dati della giurisprudenza (es. Cass. 12395/2024) | Accesso non disponibile | Citata come segnalazione (Q-11) |
| Testi unici fiscali in vigore dal 2027 | Corrispondenze ancora da consolidare | Q-13 |

---

## 4. Inventario dei file in `FONTI/` (SHA-256)

I documenti pubblici sono conservati come scaricati dai siti istituzionali indicati: atti normativi, atti amministrativi, modulistica pubblica, pagine informative.
I file `pagine_web/*.txt` sono estrazioni testuali delle pagine HTML. Ognuno riporta in testa l'URL di origine e la data di acquisizione.
I file di `08_elaborazioni_cartografiche` sono ritagli ricavati dai documenti ufficiali.

| File | Byte | SHA-256 |
|---|---:|---|
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/00_Accordo_Territoriale_Pinerolo_2024.pdf` | 289744 | `c98f6d02da00eb691c5a143da42c7e9f122e9137c7fb6abf91155eb2061911aa` |
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/All00_Mappa.pdf` | 7848442 | `eddb3eb1eecd18c8b6b0196ccec61c83e89b6849faa0856e238ec12a779a19d1` |
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/All01_Tabella_valori_canone.pdf` | 245666 | `9250bd70c620c84431db5e4cf89b3e5a082b31524b386b41a3c664905f165320` |
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/All02_Tabella_valori_canone_studenti.pdf` | 159017 | `a8bf1fff453cb8360bb47b7618632f89994d7ecdbe3d509c05e0ca3eb0bcd6e1` |
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/All03_Contratto_agevolato_3+2.pdf` | 160153 | `881568cfd50a66c51bfbc2eeb8979e94f3566b66b698ef8b412157fc8e8368cb` |
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/All04_Contratto_transitorio.pdf` | 159009 | `dabca9d2fb90ea60276a3e05702dc8976692b511458545f65e450182dbeaf224` |
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/All05_Contratto_studenti.pdf` | 143431 | `9023928622bf10e63800ddd3615d0b369f9e5f00f34d38fee0e415feebbf04bd` |
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/All06_Contratto_parziale_transitorio.pdf` | 146483 | `f85e3f1d5eb43b33c33be90e4c1be989eb2b7e1183f9a283ce59f21791e4401c` |
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/All07_Contratto_parziale_transitorio_studenti.pdf` | 147924 | `75b46dbf835b4fab321b8ab63dc5846f1cd9cfacd2e2356ee55690a8a37bc74f` |
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/All08_Attestazione_congruita.pdf` | 156423 | `66867346b9e245fddf57ea7759ee36fc411f5870035d399b55fdf959e0868c9e` |
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/All09_Attestazione_congruita_parziali.pdf` | 157821 | `55c31d7f459442dc2dd7687625eca7c0107d50a3406393d8f3b6c5718784c957` |
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/All10_Tabella_oneri_accessori.pdf` | 128404 | `6e2ac271cd1d2b59343e34ffdc4428159cc292008d0c0a766e85bd1f0f45a99c` |
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/All11_Elenco_arredo_minimo.pdf` | 162575 | `9498de1fc63455429aa978b85d8806238bb88df24371dd0a2d2920696f25e393` |
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/Lista_organizzazioni_firmatarie.pdf` | 53048 | `ad9c51d08c7f36c287f246b48498dd3ffa736ace5dd59bb2ebb887e79cfc4a9c` |
| `FONTI/01_comune_pinerolo_accordo_territoriale_2024/pagine_web/scheda_contratti_agevolati_accordo_2024.txt` | 3293 | `08fa2cd738f1a0797cf958df182bb1ad5a9cabc194d8975904900de4d55d55ed` |
| `FONTI/02_comune_pinerolo_imu/IMU_Aliquote_2024.pdf` | 187620 | `ada5068e66d7d67a86f4f96bb6c686b22167063b5af292f22919508611256654` |
| `FONTI/02_comune_pinerolo_imu/IMU_Aliquote_2025.pdf` | 13772 | `d7fbcf11e60758e534c5a15f614b87d2f0f599406625f02639942a3bd1f88e2a` |
| `FONTI/02_comune_pinerolo_imu/IMU_Comunicazione_perdita_agevolazioni.pdf` | 134596 | `2eea2c73a4bc73f6dcb2682d50b1d2b342f1b0738c6b4bedb8472f4687094b11` |
| `FONTI/02_comune_pinerolo_imu/IMU_Contratti_agevolati_info.pdf` | 138528 | `e0612063abf24947b867aafb72653ad918627ba0a18814b367cd1b5e76221e4e` |
| `FONTI/02_comune_pinerolo_imu/IMU_Delibera_CC_67_2024.pdf` | 136180 | `087357186a356df932c66918e7b6938f0dc731ba2eae6626a7e3b1ea9e0d487d` |
| `FONTI/02_comune_pinerolo_imu/IMU_Novita_aliquote_2025.pdf` | 63108 | `5394b8b82908e20f565cd703e1bcbf1cd9e08d322feb1a76395b49fe43fca2e9` |
| `FONTI/02_comune_pinerolo_imu/IMU_Regolamento.pdf` | 272733 | `884e50ec3642bcf640a3e6a9b1bcc91e0132a936e3403427029a86e450bbd462` |
| `FONTI/02_comune_pinerolo_imu/pagine_web/servizio_IMU.txt` | 29981 | `09d08b26d0b79e35037f355bcf4dcb33e4885ed194908b8632f3684b63193c54` |
| `FONTI/03_comune_pinerolo_uffici/Carta_servizio_tributi.pdf` | 266823 | `39a7317b4406b3413c22650f77cf1b997a093fc29f9c8766b862aad72b822322` |
| `FONTI/03_comune_pinerolo_uffici/pagine_web/notizia_orari_servizi_demografici_2025.txt` | 1715 | `ba69f69ea51038a636cea3f73b8723452e7f14735364c47c5765a74c0d5ae1f2` |
| `FONTI/03_comune_pinerolo_uffici/pagine_web/scheda_ASLO.txt` | 1548 | `db9adb2740bde28957ff6e4f3f945d0a3576d76f1de492cb6dcf9c15f28a8d5b` |
| `FONTI/03_comune_pinerolo_uffici/pagine_web/servizio_cambio_residenza.txt` | 14736 | `883ebba0f65aac58e4fe45a89d3458d3420a58e83a8670f628a2df6f7985fb44` |
| `FONTI/03_comune_pinerolo_uffici/pagine_web/ufficio-anagrafe-aire.txt` | 3978 | `a80078ed854c3c258d316b4c0f59b09851b16c61ca4003535d87d1c3ebc3a0b3` |
| `FONTI/03_comune_pinerolo_uffici/pagine_web/ufficio-politiche-sociali-abitative-lavoro.txt` | 6363 | `5b12907118ebacdd262da7ebeb2099765a9cecf2b4b9f516a5d454d3c4f5ab4e` |
| `FONTI/03_comune_pinerolo_uffici/pagine_web/ufficio-protocollo-archivio.txt` | 2244 | `560dbd3564f1604ccc6d17f1fc5b48ddb0e1d5d5c379c70d5aec36a548920e07` |
| `FONTI/03_comune_pinerolo_uffici/pagine_web/ufficio-relazioni-pubblico-urp.txt` | 4512 | `950ce87a46cf36bbd675728685df5326f84fa0ed4b51422c56c1607e49671c30` |
| `FONTI/03_comune_pinerolo_uffici/pagine_web/ufficio-tributi.txt` | 2356 | `aed8ff0de827ee37e72622be2672a8de55696ca78191f20bd21b1368bb15afe0` |
| `FONTI/04_normattiva/DL34_2019.akn.xml` | 1003184 | `9ab9c1685bc966f11edc62d86420d189aa67a026a5c53662226291aa1975cebf` |
| `FONTI/04_normattiva/DL47_2014.akn.xml` | 163906 | `41fc9aabbb3e4ddafbe0631aac64380de219e861266e1b47c132b401a163272e` |
| `FONTI/04_normattiva/DL551_1988.akn.xml` | 30531 | `59ecf986a62fcb90e316568d4f2afc0fe5740b5a3ddc34dbbb308e015df7776c` |
| `FONTI/04_normattiva/DLGS147_2026.akn.xml` | 205709 | `937c766e75fb1a164499e78506f8a1f5409a3220172a1c0113aeaa5acba67188` |
| `FONTI/04_normattiva/DLGS192_2005.akn.xml` | 297223 | `ebc334edac1a8967dd8e19b635d21616a578eef309b6c2cf1a0f5d6c098511d5` |
| `FONTI/04_normattiva/DLGS23_2011.akn.xml` | 195810 | `2beba14d002b7229e24efc230e29ab5a2c3d4a60e02bc1dd009967e4d2fcb4f5` |
| `FONTI/04_normattiva/DPR131_1986.akn.xml` | 617937 | `9d4ee76a1cbf9e3dd734c09d22b13227dfddf75088f4af1941e33a4d5e8f83ec` |
| `FONTI/04_normattiva/L160_2019.akn.xml` | 1370682 | `33de2c59ae6af07ad4e60dca79bd975e1fdd47cd4577e5452acce4dfe5f7ded0` |
| `FONTI/04_normattiva/L311_2004.akn.xml` | 1061745 | `a1b09c35808a6bfb1ae0ecb5b54c278f27bf43a630bbc9bc8cb8b76143eb6443` |
| `FONTI/04_normattiva/L392_1978.akn.xml` | 199558 | `9d1d31cf3f1b4675878990355c334d3b7615ed89c9cc74f35a24f0ff5b1e0258` |
| `FONTI/04_normattiva/L431_1998.akn.xml` | 144441 | `9e249e9f292bf8c902ecdf71bf87ee0c1cbfb77b272f1dea910f99b766471cdb` |
| `FONTI/04_normattiva/TUIR_917_1986.akn.xml` | 2083110 | `ee3275d057ed8f36a98a82e97324756b5483dd7d4b0a8baae9ccb9f618b5ac72` |
| `FONTI/05_gazzetta_ufficiale/GU_SG_040_2004-02-18_Delibera_CIPE_87-2003_pp22-35.pdf` | 802410 | `0ec57847fc9f1d62648fa85ebc27b6545e3e9bf8b75a0804ffa70528d54d238b` |
| `FONTI/05_gazzetta_ufficiale/GU_SG_062_2017-03-15_completa_DM_16-01-2017_pp86-119.pdf` | 5771218 | `cf73d3c32776087a21ac16c97718bba7b56bcda5dd3fb3c843e8bfc61b3d55ff` |
| `FONTI/06_agenzia_entrate/AE_Circolare_20E_2012.pdf` | 95526 | `04ec4630f9afc79f4d086d34f0e1d349705b59820bb96675881351e73168b0d7` |
| `FONTI/06_agenzia_entrate/AE_Circolare_26E_2011.pdf` | 207962 | `58c15873714a7bc6215b25170692a266adb24f8f1ed20fe0476f347f7202ba5b` |
| `FONTI/06_agenzia_entrate/AE_Circolare_47E_2012.pdf` | 69737 | `808fb1d5bd78c632f8b86a1951807fdc5bbe7a196ee9d23bdc01e91d89980475` |
| `FONTI/06_agenzia_entrate/AE_Provvedimento_RLI_19032019.pdf` | 619329 | `a6e613ffd7065a5a1677c990789937f860391ade099b4311027247943a9dcf85` |
| `FONTI/06_agenzia_entrate/AE_RLI_Istruzioni_2026.pdf` | 530884 | `8a7133a7c8b45b3e2993f18fbc00ac67a28e26704063cfc12d6e82bc08880cd4` |
| `FONTI/06_agenzia_entrate/AE_RLI_Modello_2026.pdf` | 145602 | `4247a2f2d73acf8fe252991529c84235c70331b936d2fbc371f4bf189ff6f2e5` |
| `FONTI/06_agenzia_entrate/AE_RLI_Motivi_aggiornamento.pdf` | 390824 | `83029af4fbb5b353767b2daed733219a7e684ba326b4a3bbd3176cadd94cc446` |
| `FONTI/06_agenzia_entrate/AE_Risoluzione_115E_2017.pdf` | 260869 | `52bdde26c7f4c9c2252b25c9324ae4205835960f468f3dfe33f03ea4351ccf78` |
| `FONTI/06_agenzia_entrate/AE_Risoluzione_83E_2013_APE.pdf` | 46527 | `64f2809add5b29267ae462b22e40b1625e088494bdd8c0f2a2a54ba236f80731` |
| `FONTI/06_agenzia_entrate/pagine_web/area_casa_cedolare_secca.txt` | 3818 | `6296bc7b8ce5ac04c0661467bba0daa8d95b79076c11071c558b4a154be56a7c` |
| `FONTI/06_agenzia_entrate/pagine_web/area_casa_regime_ordinario.txt` | 4944 | `0853e915b7b60148c4efb45217c60caf2f58eceedef6f33fa2cb77f33da698b7` |
| `FONTI/06_agenzia_entrate/pagine_web/area_casa_risoluzione_cessione_proroga.txt` | 6201 | `4c284d8f280f16a8b93bfe1d357098820f0049a114b8261b0c7e3ef9a19bd232` |
| `FONTI/06_agenzia_entrate/pagine_web/scheda_cedolare-secca-come-registrare.txt` | 1383 | `20c54521d0632d1deedf93d484101777fa82fe8918cd57f7941cfee845eebdd9` |
| `FONTI/06_agenzia_entrate/pagine_web/scheda_cedolare-secca-come-si-paga.txt` | 2879 | `2f923eeda655d6514d2cd3a3e0c3f7b0864688abfc5841867bc52b972ba38c82` |
| `FONTI/06_agenzia_entrate/pagine_web/scheda_cedolare-secca-come-si-sceglie.txt` | 2491 | `a48257869cba8ad35d1d0a66b3e13cfc92b91e7abea094caad6a62426e6fbc52` |
| `FONTI/06_agenzia_entrate/pagine_web/scheda_cedolare-secca-normativa-e-prassi.txt` | 4872 | `d18edb236d2126ae3a7d48f6e49c63e4b71add82e9ea76c4979a25154935a018` |
| `FONTI/06_agenzia_entrate/pagine_web/scheda_cedolare_che_cose.txt` | 8564 | `0ac21b5b8e5c34e8922777777fd26ffb92a3c03f6597d0bacf11bf96484095c2` |
| `FONTI/06_agenzia_entrate/pagine_web/trova_ufficio_Pinerolo_pubblicita_immobiliare.txt` | 1621 | `f796f41e1499f60c32b90571b3e46112a36b83893607bafb5cc2b2a867e76bed` |
| `FONTI/06_agenzia_entrate/pagine_web/trova_ufficio_Pinerolo_servizi_fiscali.txt` | 1714 | `7e22e517ae750b007801a6e4a2787f20e3438d87cc368f6c83807e8f5a5b7905` |
| `FONTI/07_mef_dipartimento_finanze/MEF_Indicazioni_versamento_seconda_rata_IMU_2026.pdf` | 101002 | `7d920c9e6fa74346662243f378e6299e3bc51094b826f331ff2e305fc1e56352` |
| `FONTI/07_mef_dipartimento_finanze/MEF_Prospetto_aliquote_IMU_2025_Pinerolo_G674_ID741.pdf` | 20005 | `a69e63f3236e304003ec85187d65facac1c4151f72b4c9257456862bb71c3a13` |
| `FONTI/07_mef_dipartimento_finanze/pagine_web/ricerca_IMU_Pinerolo_anno_2024.txt` | 1342 | `ba5a7333d6bba4d53fca5dbd14727cc3a87ff0ddcacbd1a423a8b6e3563292e4` |
| `FONTI/07_mef_dipartimento_finanze/pagine_web/ricerca_IMU_Pinerolo_anno_2025.txt` | 1348 | `be9bf1f5e9ccdb405a3944614c3c02f59a46722fef6413573da01f95e72aaf44` |
| `FONTI/07_mef_dipartimento_finanze/pagine_web/ricerca_IMU_Pinerolo_anno_2026.txt` | 1076 | `93088bd77729bf63207cdecae148a5fa2bb658bb98d398bd254bdc44a0b5c5e0` |
| `FONTI/07_mef_dipartimento_finanze/pagine_web/ricerca_IMU_Pinerolo_anno_2027.txt` | 513 | `7943dc88e202c52cfcbb52d685c00bc5a5e7caf65ceef5f14d17a0844bfa9e73` |
| `FONTI/08_elaborazioni_cartografiche/CIPE_87-2003_AllegatoA_Piemonte_ritaglio.png` | 34278 | `fcffbc79bedaeca32f4b2de7c54b8bddf528dec7b48897ba8ba19c14b2da7b5f` |
| `FONTI/08_elaborazioni_cartografiche/Mappa_zone_dettaglio_centro.jpg` | 690816 | `9766634115f5ad6e3b53fbe5758560897b2b5f3b2b764c321cc97d5f3e73fc9d` |
| `FONTI/08_elaborazioni_cartografiche/Mappa_zone_dettaglio_est.jpg` | 253039 | `98ded2311142bcd90e4a103807a90bb7296f0f06bcb2e87ed5ad1b171440b3f3` |
| `FONTI/08_elaborazioni_cartografiche/Mappa_zone_dettaglio_nord.jpg` | 393990 | `17d75eb2f86edcea9ae4a1f9abd25b1aa223e9ea8f3a5c86775ea6c95d91d8eb` |
| `FONTI/08_elaborazioni_cartografiche/Mappa_zone_dettaglio_ovest.jpg` | 498231 | `98831770c921492bfc88ad1ab93a57e45c9954b81e85f0332eff91b7645cf4e0` |
| `FONTI/08_elaborazioni_cartografiche/Mappa_zone_panoramica.jpg` | 236383 | `4a5a92a3f72d3955fed570092377e9b90578bbf1159d376a2f734d3aa94e480f` |
