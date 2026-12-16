# SPECIFICA FUNZIONALE — Fase F01

Progetto: PINEROLO_AFFITTI. PWA (Android e PC) per la locazione abitativa nel Comune di Pinerolo.
Destinatario: il team di sviluppo (Codex), fase F02 e successive.
Stato: specifica normativa, matematica e funzionale. **Non contiene codice applicativo.**
Data di riferimento normativo: 15/12/2026.
Aggiornamento: 16/12/2026, variazione V-01 (zona a selezione manuale, §3 e §16).

Documenti collegati:

- `FONTI_NORMATIVE.md`: le fonti.
- `MATRICE_REGOLE_NORMATIVE.tsv`: una riga per ogni regola, con ID `R-…`.
- `MATRICE_COMBINAZIONI.tsv`: tutte le combinazioni dei parametri.
- `OBBLIGHI_E_SCADENZE.md`: adempimenti e scadenze.
- `CASI_TEST.md`: casi di prova con ID `TC-…`.
- `QUESTIONI_NORMATIVE_APERTE.md`: questioni aperte con ID `Q-…`.
- `ELENCO_UFFICI.json`: uffici e associazioni.

Convenzioni: "Accordo" indica l'Accordo territoriale di Pinerolo del 16/12/2024; "All. n" indica i suoi allegati; "DM" indica il DM 16/01/2017.

---

## 1. Ambito

### 1.1 Incluso

| Codice | Contratto | Base giuridica | Durata | Canone |
|---|---|---|---|---|
| `LIB_4+4` | Locazione abitativa a canone libero | art. 2 c. 1 L. 431/1998 | 4 anni + rinnovo di 4 | libero |
| `CON_3+2` | Locazione agevolata (canone concordato) | art. 2 c. 3 L. 431/1998; Accordo cap. I | 3 anni + proroga di diritto di 2 | Accordo, All. 1, riga 3+2 |
| `CON_4+2` | come sopra, durata maggiorata | idem; Accordo cap. I D-1 | 4 + 2 | All. 1, riga 4+2 |
| `CON_5+2` | come sopra | idem | 5 + 2 | All. 1, riga 5+2 |
| `CON_6+2` | come sopra | idem | 6 + 2 | All. 1, riga 6+2 |

Regime fiscale: **solo cedolare secca** (art. 3 D.Lgs. 23/2011). Il regime IRPEF ordinario non va calcolato. L'app deve però spiegare che la cedolare è un'opzione e indicarne i requisiti (sezione 7.1).

### 1.2 Escluso (l'app deve segnalarlo come fuori ambito)

- Contratti transitori (art. 5 c. 1), per studenti (art. 5 c. 2–3), parziali e frazionati. Il calcolo dei transitori userebbe la riga 3+2 dell'All. 1, ma resta comunque escluso.
- Locazioni di immobili non abitativi, locazioni brevi e turistiche, sublocazioni.
- Locatori che agiscono nell'esercizio d'impresa o di arti e professioni, società ed enti (Accordo capp. VII–VIII). La cedolare è esclusa (R-CED-02).
- Locazione a grandi proprietari (Accordo cap. VI).

---

## 2. Principi di progettazione

1. **Tracciabilità.** Ogni valore calcolato indica gli ID delle regole applicate (`R-…`) e la fonte (documento e articolo o pagina).
2. **Certezza esplicita.** Ogni regola ha il livello CERTA, INTERPRETATIVA o DUBBIA.
   - Le regole DUBBIE hanno un'impostazione predefinita prudenziale e un'alternativa selezionabile dall'utente nelle impostazioni avanzate, con un avviso.
3. **Principio di prudenza.** In caso di ambiguità dell'Accordo, l'impostazione predefinita produce il canone massimo più basso. Motivo: la nullità del canone eccedente (art. 13 c. 4 L. 431/1998) e la perdita delle agevolazioni.
4. **Parametri esterni versionati.** Valori dell'All. 1, aliquote IMU, aliquote della cedolare, importi delle detrazioni e soglie stanno in tabelle dati con data di inizio e fine validità e fonte (file JSON versionati). Non vanno scritti nel codice.
   - Le aliquote IMU comunali sono indicizzate per anno d'imposta.
5. **Aritmetica decimale esatta.** Non usare il formato a virgola mobile binaria. Le regole di arrotondamento sono nella sezione 4.9.
6. **Nessuna consulenza vincolante.** L'app produce una stima e una verifica di coerenza. L'attestazione di congruità resta delle associazioni firmatarie (R-ATT-01).
7. **Offline-first** (PWA). Tabelle, mappa delle zone ed elenco uffici sono disponibili offline. Ogni pacchetto dati mostra la data dei dati.

---

## 3. Determinazione della zona (Accordo cap. I, A-1; All. 0)

> **Variazione V-01 del 16/12/2026.** Questa sezione sostituisce la regola F01 originaria (geolocalizzazione con poligoni georeferenziati, RMSE ≤ 5 m, avviso entro 25 m dal confine, zona prudente predefinita). La decisione è del committente, dopo il collaudo F03 (anomalia A-01) e la verifica F05. Il testo originario è conservato al §16.

| Area | Nome nell'Accordo | Colore | Note |
|---|---|---|---|
| 1 | Centro | **rossa** | campitura rossa della mappa |
| 2 | Semicentro | **blu** | campitura blu. La legenda della mappa riporta "SEMIPERIFERIA" (Q-03). L'app usa "Area 2 – Semicentro" e cita la discrepanza |
| 3 | Periferia | **grigia** | il resto del territorio comunale, privo di campitura nella mappa. Il grigio è il colore convenzionale dell'app |

L'**elenco viario** citato dall'Accordo **non è pubblicato** (Q-05). La zona si determina quindi così:

1. **Selezione esclusivamente manuale.** L'utente sceglie Area 1, Area 2 o Area 3 confrontando la posizione dell'immobile con la mappa ufficiale (`FONTI/01_comune_pinerolo_accordo_territoriale_2024/All00_Mappa.pdf`). È l'unico dato che determina i valori del canone. La scelta si può annullare.
2. **Nessuna zona predefinita.** Una nuova pratica non ha zona. Finché l'utente non la sceglie:
   - i canoni dei concordati (3+2, 4+2, 5+2, 6+2) non si calcolano: errore **E-ZONA**, senza minimo, massimo, proiezioni né bozza dell'All. 8, anche se è indicato un canone proposto;
   - il 4+4 a canone libero si calcola, perché non dipende dalla zona.
3. **Mappa, GPS e coordinate esclusivamente indicativi.** La mappa ufficiale, gli eventuali confini digitalizzati, il GPS, le coordinate inserite e il tocco sulla carta servono solo a mostrare un punto di riferimento. Non classificano l'immobile, non propongono una zona, non modificano la scelta dell'utente e non producono avvisi di vicinanza ai confini.
4. **Nessun requisito di precisione cartografica.** Sono eliminati il requisito di georeferenziazione con errore quadratico medio ≤ 5 m, la doppia verifica umana dei confini come condizione di funzionamento e l'avviso entro 25 m dal confine (W-ZONA-CONFINE). L'app dichiara in modo permanente che confini e punto sono indicativi e che gli scarti possono arrivare a circa 150 m (il collaudo F03 ha misurato 80–120 m tra la carta e il territorio).
5. **Casi dubbi.** Se l'immobile è vicino a un confine o la mappa non è chiara, l'utente lascia la zona vuota e chiede conferma al Comune o a un'associazione firmataria. L'app non applica una zona prudente al posto dell'utente.

Descrizione delle aree, ricavata dall'esame visivo della mappa. È indicativa e non sostituisce la mappa.

- **Area 1 (rossa)**:
  - centro storico (Piazza Vittorio Veneto, Piazza Cavour, Via Trieste, Piazza d'Armi);
  - la parte a sud di Corso Torino (Via Demo, Via Midana, Via Juvarra, Piazza Foro Boario, Via Bignone);
  - a nord fino a Via Paolo Boselli;
  - l'asse di Via Saluzzo, San Leonardo Murialdo, Via Puccini, Via Carducci fino a Via Toscanini;
  - il nucleo di **Abbadia Alpina** (Via Nazionale, Via Grosso, Via Valmaggi);
  - il nucleo di **Riva** (Corso Torino, Via Maestra, Via Monte Albergian, Via Vandalino, Via Fornaci, Via Aurora).
- **Area 2 (blu)**:
  - a nord: Via Martiri del XXI, Via Papa Giovanni XXIII, Borgo Losano, Via Santa Lucia, Strada Serena, la zona della stazione e Piazza Europa;
  - a ovest: Stradale Fenestrelle, Via Brigata Cagliari, l'area dell'ospedale, San Maurizio, San Michele, Tabona, Via Luigi Einaudi, Via Novarea, Via Asiago;
  - Via Tommaso Giustetto ad Abbadia;
  - a sud-est: Via Vigone, Via Vecchia di Buriasco, Stradale Poirino, Via Marino, Corso della Costituzione, Via Torrente Lemina;
  - **Gerbido di Riva**: Via Madre Teresa di Calcutta, Via Sapelli.
- **Area 3 (grigia)**: tutto il resto del territorio comunale, comprese le frazioni collinari e di pianura non colorate.

I ritagli di lavoro sono in `FONTI/08_elaborazioni_cartografiche/Mappa_zone_*.jpg`.

---

## 4. Calcolo del canone concordato (contratti CON_*)

### 4.1 Flusso

```
Superfici → S_conv (4.2) → S_mq con maggiorazione a) (4.3)
Elementi All.1 → P, N (4.4) → subfascia (4.5)
(durata, zona, subfascia) → [V_min, V_max] €/mq/mese (4.6), eventuale riduzione dei minimi del 10% (4.7)
V scelto in [V_min_eff, V_max]          (input o massimo/minimo proposto)
canone_base_mensile = S_mq × V           (Accordo cap. IX, alinea iniziale)
Δ% = somma algebrica delle maggiorazioni b)…j) (4.8)
canone_mensile = canone_base_mensile × (1 + Δ%/100)
canone_annuo = 12 × canone_mensile
```

### 4.2 Superficie convenzionale (Accordo cap. I, C-1) — R-SUP-01…07

Le misure sono nette, al netto dei muri (calpestabile). Si usano metri quadrati con 2 decimali.

| Componente | Coefficiente | ID |
|---|---|---|
| Alloggio, compresa la parte di mansarda con altezza ≥ 1,60 m | 1,00 | R-SUP-01, R-SUP-05 |
| Parte di mansarda con altezza < 1,60 m | 0,25 | R-SUP-05 |
| Box o autorimessa | 0,80 | R-SUP-02 |
| Cantine, soffitte, balconi, terrazze | 0,25 | R-SUP-03 |
| Aree scoperte a uso esclusivo (giardino, cortile) | 0,10, con superficie convenzionale non superiore alla superficie utile del solo alloggio esclusi i balconi | R-SUP-04 |
| Posto auto scoperto o coperto non chiuso, verande, altri locali | **non disciplinati** → impostazione predefinita 0 (prudenza). Alternativa configurabile: posto auto coperto 0,80 come il box, verande 0,25 | Q-12 |

```
S_conv = A + Mh + 0,25·Ml + 0,80·B + 0,25·(C + So + Ba + Te) + min(0,10·Sc ; A + Mh + Ml)
```

- A = alloggio; Mh e Ml = parti di mansarda alta e bassa; B = box; C = cantine; So = soffitte; Ba = balconi; Te = terrazze; Sc = area scoperta esclusiva.
- Il limite dell'area scoperta è la superficie utile del solo alloggio esclusi i balconi. L'impostazione predefinita usa A + Mh + Ml, cioè la superficie calpestabile dell'alloggio senza coefficienti (Q-12).

**Tolleranza (C-2) — R-SUP-07.** Se la superficie reale differisce da quella indicata nel contratto di non più del ±2% (unità ≤ 67 mq) o del ±4% (unità > 67 mq), il canone non cambia.
- Il confronto avviene sulla superficie indicata in contratto. L'impostazione predefinita usa S_conv; Q-06.
- La variazione percentuale è calcolata come |S_reale − S_contratto| / S_contratto × 100, e il limite è incluso.

### 4.3 Maggiorazione a) per superficie ridotta (Accordo cap. IX lett. a) — R-MAG-A

L'Accordo la chiama "maggiorazione", ma è una **trasformazione della superficie** e non una percentuale da sommare alle altre ("ad esclusione di quelle di cui alla lettera A").

| S_conv | S_mq |
|---|---|
| ≤ 41,00 | S_conv × 1,30 |
| > 41,00 e ≤ 51,00 | S_conv × 1,25 |
| > 51,00 e ≤ 67,00 | S_conv × 1,20 |
| > 67,00 e ≤ 80,00 | 80,40 (minimo convenzionale = 67 × 1,20) |
| > 80,00 | S_conv |

Note (Q-06):

- La soglia si applica alla "metratura come definita dall'Accordo", cioè **S_conv comprensiva delle pertinenze**. È la lettura letterale e l'impostazione predefinita (INTERPRETATIVA). L'alternativa è usare la superficie del solo alloggio.
- La funzione **non è monotona**: 41,00 → 53,30 ma 41,50 → 51,88; 51,00 → 63,75 ma 51,50 → 61,80. L'app deve applicarla così com'è e mostrare l'avviso informativo `W-SUP-NONMONO`.
- Fascia 80,00–80,40: il testo letterale ("tra i 67 e gli 80") lascia S_conv invariata per 80 < S_conv < 80,40. Per esempio 80,20 → 80,20 mentre 80,00 → 80,40. L'impostazione predefinita segue la lettura letterale e prudente; l'alternativa è applicare il minimo 80,40 a tutti gli S_conv < 80,40.

### 4.4 Elementi e punteggio (All. 1) — R-PUN-01…05

| Cod. | Elemento | Punti | Condizioni |
|---|---|---|---|
| 1a | Autorimessa singola o posto auto coperto a uso esclusivo, oppure posto auto o moto scoperto in cortile condominiale a uso esclusivo | 1 | 1a e 1b alternativi (max 1) |
| 1b | Posto auto o moto scoperto in cortile condominiale (non esclusivo) | 0,5 | |
| 2 | Una cantina a uso esclusivo | 1 | |
| 3 | Sottotetto o soffitta a uso esclusivo | 1 | |
| 4a | Riscaldamento centralizzato senza valvole termostatiche | 0,5 | 4a e 4b alternativi |
| 4b | Riscaldamento autonomo, oppure centralizzato con valvole termostatiche e contacalorie (salvo impossibilità tecnica per pannelli radianti) | 1 | |
| 5a | Impianto di condizionamento | 1 | 5a e 5b alternativi |
| 5b | Condizionamento mobile | 0,5 | |
| 6a | Stabile con ascensore | 1 | Elemento 6: vedi sotto e Q-07 |
| 6b | Senza ascensore, alloggio al piano terra o rialzato | 1 | |
| 6c | Senza ascensore, alloggio al 1° piano | 0,5 | |
| 6d | Sistemi per l'abbattimento delle barriere architettoniche nello stabile | 1 | |
| 6e | Mansarda con ascensore fino al piano sottostante | 0,5 | |
| 7a | Area verde condominiale | 0,5 | **Valida solo con certificazione bilaterale** (R-ATT-02). 7a e 7b alternativi |
| 7b | Area verde e/o cortile a uso esclusivo | 1 | |
| 8 | Allacciamento alla rete gas | 0,5 | |
| 9 | Impianto satellitare centralizzato con derivazione nell'alloggio | 1 | |
| 10 | Videocitofono e/o sorveglianza | 1 | |
| 11 | Porta blindata con telaio metallico | 1 | |
| 12 | Doppi vetri su tutte le aperture verso l'esterno | 1 | Esclusi i serramenti su verande |
| 13 | Servizio igienico completo | 0,5 | |
| 14 | Doppi servizi | 1 | Si somma a 13 |
| 15 | Ogni servizio oltre il secondo | 0,5 ciascuno | Si somma a 13 e 14; è un intero ≥ 0 |
| 16 | Locale lavanderia con lavabo | 0,5 | |
| 17 | Arredo cucina completo con frigorifero e lavatrice | 1 | **Escluso** se si applica la maggiorazione h) o i). Impostazione predefinita: escluso anche con e) (Q-08) |
| 18 | Balcone o terrazzo verandato senza elementi radianti | 1 | |
| 19 | Unità oltre 100 mq con doppio ingresso sullo stesso piano | 1 | Verifica: superficie alloggio > 100 |
| 20 | Fermata bus extraurbano o stazione ferroviaria entro 800 m | 1 | Calcolabile dalla posizione (OSM o GTFS) con conferma dell'utente |
| 21 | Interventi di efficientamento energetico negli ultimi 5 anni (anche solo deliberati o in corso) | 1 | Documentazione e certificazione bilaterale |
| 22 | Interventi Sismabonus (anche solo deliberati o in corso) | 1 | Documentazione e certificazione bilaterale |
| 23 | Interventi nell'alloggio per l'eliminazione delle barriere architettoniche (L. 13/1989) | 1 | Documentazione e certificazione bilaterale. **Regola k)**: se sono presenti 6d e 23, il loro punteggio complessivo è 1 |

**Elemento 6 (Q-07).** Le sottovoci 6a–6e hanno natura diversa: 6a, 6b e 6c riguardano l'accessibilità del piano, 6d gli impianti dello stabile, 6e le mansarde.
- **Impostazione predefinita (prudente):** l'elemento 6 vale come **un solo elemento**, con punteggio pari al **massimo** delle sottovoci presenti.
- Con la regola k), se sono presenti 6d e 23, la coppia vale 1 punto. In conteggio:
  - se c'è un'altra sottovoce del 6, il punteggio del 6 resta il massimo delle sottovoci;
  - l'elemento 23 conta come elemento distinto ma con 0 punti aggiuntivi oltre il punto unico 6d+23.
- In pratica, nell'impostazione predefinita:
  - `P6 = max(6a, 6b, 6c, 6e, 6d)`;
  - se è presente l'elemento 23 e anche 6d, allora `P23 = 0` e N conta 23 solo se P6 deriva da 6d;
  - altrimenti `P23 = 1`.
- **Alternativa A** (letterale additiva): ogni sottovoce del 6 vale come elemento distinto e i punti si sommano; k) limita a 1 la somma 6d + 23.

P è la somma dei punti degli elementi validi. N è il numero di elementi validi con punteggio > 0.

Un elemento è valido solo se ricorrono le sue condizioni di validità:
- certificazione bilaterale per 7a, 21, 22 e 23;
- non esclusione per il 17.

### 4.5 Subfascia (All. 1, intestazione della tabella) — R-PUN-06

| P | Subfascia |
|---|---|
| ≥ 6 | 1 |
| 4,5 ≤ P ≤ 5,5 | 2 |
| 0 ≤ P ≤ 4 | 3 |

- L'intestazione indica "6", "5,5 / 4,5" e "4/0". La lettura ≥ 6 per la subfascia 1 è INTERPRETATIVA ma l'unica coerente.
- I punteggi sono multipli di 0,5, quindi non esistono valori intermedi.

### 4.6 Valori €/mq/mese (All. 1) — R-VAL-01…04

Valori indicati come massimo – minimo.

| Durata | Area | Sub 1 | Sub 2 | Sub 3 |
|---|---|---|---|---|
| 3+2 | 1 Centro | 5,00 – 2,50 | 4,50 – 2,00 | 4,00 – 1,50 |
| 3+2 | 2 Semicentro | 4,50 – 2,50 | 4,00 – 2,00 | 3,50 – 1,50 |
| 3+2 | 3 Periferia | 4,00 – 2,50 | 3,50 – 2,00 | 3,00 – 1,50 |
| 4+2 | 1 | 5,10 – 2,50 | 4,60 – 2,00 | 4,10 – 1,50 |
| 4+2 | 2 | 4,60 – 2,50 | 4,10 – 2,00 | 3,60 – 1,50 |
| 4+2 | 3 | 4,10 – 2,50 | 3,60 – 2,00 | 3,10 – 1,50 |
| 5+2 | 1 | 5,20 – 2,50 | 4,70 – 2,00 | 4,20 – 1,50 |
| 5+2 | 2 | 4,70 – 2,50 | 4,20 – 2,00 | 3,70 – 1,50 |
| 5+2 | 3 | 4,20 – 2,50 | 3,70 – 2,00 | 3,20 – 1,50 |
| 6+2 | 1 | 5,30 – 2,50 | 4,80 – 2,00 | 4,30 – 1,50 |
| 6+2 | 2 | 4,80 – 2,50 | 4,30 – 2,00 | 3,80 – 1,50 |
| 6+2 | 3 | 4,30 – 2,50 | 3,80 – 2,00 | 3,30 – 1,50 |

- Rispetto al 3+2, ogni anno di durata iniziale in più aggiunge +0,10 €/mq ai massimi; i minimi restano invariati (Accordo D-1; DM art. 1 c. 7).
- L'aumento vale "per l'intera durata contrattuale". Impostazione predefinita: vale anche durante la proroga biennale e i rinnovi taciti, perché il contratto non cambia (Q-17).
- Per il 4+4 **non esiste tabella**: il canone è libero.

### 4.7 Riduzione del 10% dei valori minimi (All. 1, nota) — R-VAL-05

- I valori minimi possono scendere fino a −10%: 2,25, 1,80 e 1,35 €/mq rispettivamente per le subfasce 1, 2 e 3.
- Si applica solo per:
  - (a) edifici particolarmente degradati;
  - (b) locazione a parenti o affini entro il terzo grado;
  - (c) contratti predisposti dall'agenzia A.S.LO. del Comune di Pinerolo.
- Va motivata nel contratto e richiede la **certificazione bilaterale**.
- Il massimo non cambia.

### 4.8 Maggiorazioni e riduzioni percentuali (Accordo cap. IX) — R-MAG-00, R-MAG-B…J, R-MAG-X (k: R-PUN-03)

Le percentuali si **sommano algebricamente**. Il totale Δ% si applica al canone base.

| Lett. | Presupposto | Misura | Obbligatoria? | Certificazione bilaterale | Incompatibilità e note |
|---|---|---|---|---|---|
| b | Immobile costruito negli ultimi 8 anni rispetto alla stipula | fino a +20% | facoltativa | no | **Non cumulabile con le maggiorazioni positive di d)** (si applica solo la b, oppure solo la d se preferita). Con classe F/G/NC: b + (−5%) = fino a +15% (Q-18) |
| c | Ristrutturazione dell'alloggio e/o delle parti condominiali nei 10 anni precedenti | fino a +10% complessivo | facoltativa | **sì** | Spesa documentata fiscalmente **> 2 annualità del canone base** (24 × canone base mensile). Va motivata nel contratto |
| d | Classe energetica APE: A1–A4 | +6% | facoltativa (la lettera dice "potrà") | no | Non cumulabile con b |
| d | A, B, C | +5% | facoltativa | no | Non cumulabile con b |
| d | D, E | 0 | — | — | — |
| d | F, G, NC (e APE assente) | **−5%** | **obbligatoria** | no | Con lavori condominiali di efficientamento in corso vale la classe a fine lavori, se documentata dallo studio di fattibilità approvato |
| e | Acquisto di arredo ≥ 5.000 € nei 5 anni precedenti | fino a +5% | facoltativa | **sì** | Fatture e fotografie. Impostazione predefinita: esclude l'elemento 17 (Q-08) |
| f | Nessun deposito cauzionale e/o fideiussione richiesti | +2,5% | facoltativa | no | Impostazione predefinita: nessun deposito **e** nessuna garanzia (Q-09) |
| g | Recesso anticipato del conduttore con preavviso di soli 3 mesi | +2,5% | facoltativa | no | Solo art. 2 c. 3 |
| h | Immobile completamente arredato (All. 11) | +10% | facoltativa | no | Solo art. 2 c. 3. **Non cumulabile con i)**. Esclude l'elemento 17 |
| i | Arredo cucina completo con frigorifero e lavatrice | +5% | facoltativa | no | Solo art. 2 c. 3. Esclude l'elemento 17 |
| j | P ≥ 8 **e** N ≥ 9 | +10% | facoltativa | **sì** | Possibile solo in subfascia 1 |
| k | 6d e 23 presenti insieme | — | — | — | Regola di punteggio (4.4), non è una maggiorazione |

- Δ% minimo = −5 se la classe è F/G/NC, altrimenti 0.
- Δ% massimo teorico ammissibile = b 20 + c 10 + e 5 + f 2,5 + g 2,5 + h 10 + j 10 = **+60%**.
- Le maggiorazioni indicate "fino a" (b, c, e) ammettono qualunque valore tra 0 e il massimo.
- Per quelle a misura fissa (d positiva, f, g, h, i, j) l'impostazione predefinita è "tutto o niente". In alternativa è ammesso un valore ridotto, perché anche quelle sono "potrà" (Q-10).
- Tutte le combinazioni sono enumerate in `MATRICE_COMBINAZIONI.tsv`: 12.288 righe per i concordati, di cui 6.144 ammissibili, più 1 riga per il 4+4.

### 4.9 Arrotondamenti (Q-14)

| Grandezza | Regola |
|---|---|
| Superfici (S_conv, S_mq) | 2 decimali, arrotondamento commerciale a metà verso l'alto, applicato a ogni prodotto |
| Valori €/mq ridotti (riduzione dei minimi) | 2 decimali |
| Canone base mensile | 2 decimali (S_mq × V) |
| Canone mensile | 2 decimali (base × (1 + Δ%)) |
| Canone annuo | 12 × canone mensile (esatto, 2 decimali) |
| Imposte (cedolare, IMU) | 2 decimali sul calcolo finale. Gli importi F24 vanno arrotondati all'unità di euro solo in fase di versamento: fino a 49 centesimi per difetto, da 50 per eccesso. È una funzione separata |

### 4.10 Verifica di conformità di un canone proposto — R-VAL-06…08

Dato un canone mensile proposto `Cp`:

- `C_max = round2(round2(S_mq × V_max) × (1 + Δ%max_applicato/100))`, dove Δ%max_applicato è la somma delle maggiorazioni dichiarate al loro massimo.
- `C_min = round2(round2(S_mq × V_min_eff) × (1 + Δ%min/100))`.
- Esiti:
  - `Cp > C_max` → **NON CONFORME (ECCEDENTE)**. Mostra l'eccedenza mensile e annua e l'avviso art. 13 c. 4 L. 431/1998 (nullità della parte eccedente, ripetizione entro 6 mesi dalla riconsegna).
  - `Cp < C_min` → **FUORI FASCIA (INFERIORE)**. Avviso: il canone non rispetta l'Accordo, con rischio di contestazione delle agevolazioni (Q-20).
  - Altrimenti → **CONFORME, salvo attestazione**. Si ricava `V_implicito = Cp / (S_mq × (1 + Δ%))`.

### 4.11 Output per l'attestazione di congruità (All. 8)

L'app precompila una bozza con i campi del modello All. 8:

- mq convenzionali e percentuale di maggiorazione per superficie;
- zona;
- numero ed elenco degli elementi e punti;
- €/mq applicato;
- percentuali di maggiorazione con il motivo;
- canone complessivo;
- data di deposito dell'Accordo, campo da confermare (Q-04).

La bozza non sostituisce l'attestazione.

---

## 5. Contratto 4+4 a canone libero

- Il canone è libero: non c'è tabella e non serve attestazione.
- L'app chiede il canone mensile come input. Può suggerire un confronto con il canone concordato massimo calcolato per lo stesso immobile.
- Calcola il **canone libero di pareggio**, cioè il canone libero che dà lo stesso netto annuo del concordato:
  `C_lib_pareggio_mensile = (Netto_conc + IMU_lib) / (12 × (1 − 0,21))`.
  La formula vale con mesi locati pieni e spese uguali nei due casi.

---

## 6. Durate, proroghe, rinnovi e cessazione

| Evento | 4+4 (art. 2 c. 1) | Concordato X+2 (art. 2 c. 3 e c. 5) |
|---|---|---|
| Prima scadenza | fine del 4° anno | fine del 3°, 4°, 5° o 6° anno |
| Alla prima scadenza | rinnovo automatico di 4 anni. Il locatore può negarlo solo per i motivi dell'art. 3, con preavviso di almeno 6 mesi (raccomandata) | **proroga di diritto di 2 anni**, salva la disdetta del locatore per i motivi dell'art. 3 con preavviso di 6 mesi |
| Seconda scadenza | ciascuna parte può avviare il rinnovo a nuove condizioni o rinunciarvi con raccomandata almeno 6 mesi prima. In mancanza, rinnovo tacito alle stesse condizioni (durata: Q-22) | ciascuna parte può avviare il rinnovo o rinunciarvi con raccomandata almeno 6 mesi prima. In mancanza, **rinnovo tacito di 2 anni in 2 anni** (art. 2 c. 5, nell'interpretazione autentica dell'art. 19-bis DL 34/2019) |
| Recesso del conduttore | per gravi motivi, preavviso di 6 mesi (art. 3 c. 6) | per gravi motivi, preavviso di 6 mesi (All. 3 art. 8). Con la maggiorazione g): recesso libero con 3 mesi |
| Mancata destinazione dopo la disdetta | ripristino o risarcimento di 36 mensilità (art. 3 c. 3) | idem (All. 3 art. 1) |

Il calcolo delle date è in `OBBLIGHI_E_SCADENZE.md` §3.

Convenzioni:
- scadenza = giorno precedente l'anniversario della decorrenza;
- preavviso di 6 mesi = la comunicazione deve **pervenire** entro lo stesso giorno del sesto mese precedente la scadenza, oppure l'ultimo giorno del mese se quel giorno non esiste (atto recettizio; INTERPRETATIVA prudente).

---

## 7. Fiscalità del locatore: cedolare secca

### 7.1 Requisiti (R-CED-01…05)

- Locatore persona fisica, proprietario o titolare di un diritto reale di godimento, che **non** agisce nell'esercizio di un'impresa o di arti e professioni (art. 3 c. 1 e c. 6).
- Immobile abitativo (gruppo A escluso A/10) e pertinenze locate congiuntamente.
- Conduttore che agisce nell'impresa o professione:
  - la prassi AE (circ. 26/E/2011) esclude la cedolare;
  - Cass. 12395/2024 la ammette.
  - DUBBIA, Q-11. Impostazione predefinita: avviso bloccante leggero ("verificare").
- **Opzione**: va esercitata con il modello RLI alla registrazione, oppure nelle annualità successive entro 30 giorni dalla scadenza dell'annualità precedente, oppure in sede di proroga entro 30 giorni.
- **Raccomandata preventiva al conduttore** con rinuncia agli aggiornamenti del canone. Non serve se il contratto contiene già la rinuncia espressa (art. 3 c. 11).
  - Il contratto tipo dell'Accordo (art. 2) esclude l'aggiornamento ISTAT se il locatore opta per la cedolare, quindi integra la rinuncia. La comunicazione è comunque raccomandata come buona pratica.
- **Comproprietari**: l'opzione è individuale. Il calcolo va fatto per quota di possesso.

### 7.2 Aliquota e base (R-CED-06…09)

| Contratto | Aliquota | Motivo |
|---|---|---|
| CON_* (art. 2 c. 3) | **10%** | Pinerolo è comune ad alta tensione abitativa (delibera CIPE 87/2003) e la riduzione è a regime (art. 3 c. 2 D.Lgs. 23/2011) |
| LIB_4+4 | **21%** | art. 3 c. 2 |

- `base_cedolare = max(canone annuo di competenza ; rendita catastale × 1,05)`, cioè non meno del reddito determinato ai sensi dell'art. 37 TUIR (art. 3 c. 6). Nella pratica il canone è quasi sempre superiore.
- Con la cedolare **non sono deducibili spese** e non si applica la riduzione forfettaria del 5%.
- `cedolare_anno = aliquota × base_cedolare × quota_possesso`.
- **Canoni non percepiti** (art. 26 TUIR): non concorrono al reddito dalla data dell'intimazione di sfratto per morosità o dell'ingiunzione di pagamento (contratti dal 2020). Spetta un credito d'imposta per le imposte versate su canoni non percepiti, se la morosità è accertata. L'app deve prevedere l'input dei mesi non percepiti con procedura avviata.
- **Aggiornamento ISTAT sospeso** per tutta la durata dell'opzione (art. 3 c. 11). Nel modello pluriennale il canone resta costante finché dura la cedolare.
- Sono sostituite le imposte di registro e bollo sul contratto, sulle proroghe e sulle risoluzioni.
- **Non** è sostituita l'imposta per la cessione del contratto: 67 € in misura fissa (prassi AE).
- **Ordinario e cedolare**: la scelta è irrevocabile per l'annualità. La revoca vale dall'annualità successiva, entro 30 giorni dalla sua scadenza, con versamento dell'imposta di registro (R-CED-10).

### 7.3 Versamenti (R-CED-11)

Scadenze e modalità sono quelle dell'IRPEF (scheda AE "come si paga").

- **Saldo**: entro il 30/06 dell'anno successivo, oppure il 30/07 con maggiorazione dello 0,40%. Codice F24 **1842**.
- **Acconto**: 100% della cedolare dell'anno precedente, dovuto se supera 51,65 €.
  - Se è inferiore a 257,52 €: unica rata entro il 30/11 (codice **1841**).
  - Altrimenti 40% entro il 30/06 o il 30/07 (+0,40%), codice **1840**, e 60% entro il 30/11, codice **1841**.
  - Rate al 50% per i soggetti con ISA.
- **Primo anno di opzione**: nessun acconto.

---

## 8. IMU (L. 160/2019, regolamento e delibere di Pinerolo)

### 8.1 Calcolo (R-IMU-01…08)

```
BI = rendita_catastale × 1,05 × 160         (gruppo A escluso A/10; C/2, C/6, C/7)  c. 745
IMU_annua = BI × aliquota × quota_possesso × (mesi/12) × fattore_riduzione
fattore_riduzione = 0,75 per le abitazioni locate a canone concordato (c. 760; Reg. art. 14 c. 6)
```

| Fattispecie (Pinerolo, prospetto 2025 ID 741, vigente anche nel 2026) | Aliquota | Riduzione | Aliquota effettiva |
|---|---|---|---|
| Abitazione locata con accordi o patti territoriali (CON_*) | 0,48% | 75% | **0,36%** |
| Altri fabbricati, compresa l'abitazione locata a canone libero (LIB_4+4) | 1,02% | — | **1,02%** |
| Abitazione a disposizione (non locata da almeno 12 mesi, senza arredi e senza utenze attive) | 1,06% | — | 1,06% |
| Comodato a parenti di primo grado che vi risiedono | 0,76% | (eventuale riduzione del 50% ex c. 747, fuori ambito) | 0,76% |
| Abitazione principale non di lusso (del locatore che risiede altrove) | esente | — | 0 |

Condizioni per lo 0,48% (DUBBIA nei dettagli, Q-15 e Q-16):

- contratto art. 2 c. 3 conforme all'Accordo;
- attestazione (Q-02);
- dichiarazione sostitutiva sul modulo comunale entro il termine della dichiarazione IMU (Reg. art. 14 c. 4), valida anche per gli anni successivi;
- il modulo indica la locazione "a titolo di abitazione principale" del conduttore.

La riduzione al 75% (c. 760) richiede invece solo che il contratto sia concordato con attestazione (Reg. art. 14 c. 6).

**Pertinenze.** Lo 0,48% si applica all'abitazione **interamente locata** e alle sole pertinenze "ammesse per legge per l'abitazione principale", cioè al massimo una per categoria C/2, C/6, C/7 (scheda comunale "Novità aliquote IMU 2025"; L. 160/2019 c. 741 lett. b). Questa parte è CERTA. Le pertinenze ulteriori pagano l'1,02%. Riduzione al 75% sulle pertinenze ammesse: INTERPRETATIVA (Q-16).

**Computo a mesi** (c. 761):
- un mese conta se la condizione dura per più della metà dei giorni del mese;
- l'agevolazione si applica "per il periodo dell'anno durante il quale sussistono le condizioni" (Reg. art. 14 c. 5);
- nei mesi non coperti dal contratto si applica l'aliquota della fattispecie effettiva: 1,02% se sfitta da meno di 12 mesi, 1,06% se a disposizione da almeno 12 mesi con le condizioni indicate.

**Anni successivi.**
- 2026: aliquote 2025 confermate (indicazioni MEF, R-IMU-05).
- 2027 e seguenti: parametro annuale da aggiornare. Se il MEF non pubblica un prospetto entro il 28/10, restano le aliquote dell'anno precedente (c. 767, terzo periodo). Q-01.

**Versamenti:** acconto entro il 16/06 (50% sulla base delle aliquote dell'anno precedente) e saldo entro il 16/12. È possibile l'unica soluzione entro il 16/06. Codice F24 per gli altri fabbricati: **3918**. Pinerolo ha codice ente **G674**.

**Dichiarazione** (c. 768-bis, introdotto dal D.Lgs. 147/2026):
- solo telematica, entro il 30/06 dell'anno successivo;
- necessaria per le agevolazioni (concordato) e per le variazioni;
- nelle more del nuovo decreto si usa il modello del DM 29/07/2022.

### 8.2 IMU del conduttore

Il conduttore non paga l'IMU. Paga la **TARI**, fuori ambito; l'app la cita solo come onere del conduttore.

---

## 9. Agevolazioni per il conduttore (TUIR art. 16) — R-DET-01…06

| Contratto | Reddito complessivo ≤ 15.493,71 € | ≤ 30.987,41 € | oltre |
|---|---|---|---|
| CON_* (art. 16 c. 1, abitazione principale) | **495,80 €** | **247,90 €** | 0 |
| LIB_4+4 (art. 16 c. 01) | **300,00 €** | **150,00 €** | 0 |
| Giovani tra 20 e 31 anni non compiuti, reddito ≤ 15.493,71 €, qualsiasi contratto L. 431 (intera unità o porzione) destinata a propria residenza e diversa dall'abitazione principale dei genitori, per i primi 4 anni di durata (art. 16 c. 1-ter) | max(991,60 ; min(20% × canone annuo ; 2.000)) | — | — |

- Le detrazioni **non sono cumulabili**: si applica la più favorevole (c. 1-quater).
- Sono rapportate ai mesi di destinazione ad abitazione principale (c. 1-quinquies).
- Con più conduttori intestatari, la detrazione è ripartita.
- Se la detrazione supera l'imposta lorda (incapienza), la parte non utilizzata è riconosciuta come importo spettante (c. 1-sexies).

---

## 10. Residenza

| Soggetto | Regola | Fonte | Certezza |
|---|---|---|---|
| Conduttore (CON_*) | Deve chiedere la residenza nell'alloggio entro 30 giorni dalla registrazione. Altrimenti il locatore invia una diffida con ulteriori 30 giorni, poi segnala al Comune | Accordo cap. X; All. 3 art. 16 | CERTA (contrattuale) |
| Conduttore (anagrafe) | Dichiarazione di residenza entro 20 giorni dal trasferimento | DPR 223/1989 art. 13; pagina del servizio comunale | CERTA |
| Conduttore: detrazioni | Abitazione principale (dimora abituale) del conduttore | TUIR art. 16 | CERTA |
| Locatore: IMU | Se il locatore risiede nell'immobile e ne loca una parte (unica rendita), mantiene il trattamento dell'abitazione principale. Caso fuori ambito per i contratti parziali | Reg. IMU art. 6 c. 7 | CERTA |
| Locatore: cedolare | La residenza del locatore non rileva: i non residenti possono optare (prassi AE) | circ. 26/E/2011 | INTERPRETATIVA |
| Locatore: aliquota 0,48% | Nessun requisito di residenza del locatore | Prospetto 2025 | CERTA |

---

## 11. Attestazione di congruità — R-ATT-01…04

| Caso | Requisito | Fonte |
|---|---|---|
| Contratto **non assistito** (stipulato senza l'assistenza delle organizzazioni) | Attestazione obbligatoria per le agevolazioni fiscali (cedolare al 10%, riduzione IMU, detrazione del conduttore) | DM art. 1 c. 8 ("almeno una organizzazione firmataria"); Accordo cap. X ("un rappresentante delle Associazioni degli inquilini **e** uno dei proprietari") |
| Contratto **assistito** | La sottoscrizione delle organizzazioni che assistono vale come attestazione. La prassi segnala che l'attestazione è comunque richiesta (Q-02) | DM art. 1 c. 8 |
| Maggiorazioni c, e, j; riduzione dei minimi; elementi 7a, 21, 22, 23 | **Certificazione bilaterale** (un'associazione dei proprietari e una degli inquilini) come condizione di validità | Accordo cap. IX; All. 1 |
| IMU 0,48% | Il modulo comunale richiede la certificazione "sottoscritta e vidimata" da un'associazione degli inquilini e una dei proprietari | Modulo del 13/01/2026 |

Impostazione predefinita dell'app: **attestazione bilaterale sempre**. È il requisito più stringente e comune a tutte le fonti locali.

Il costo dell'attestazione (tariffa dell'associazione) è un input; non esiste un tariffario pubblico.

---

## 12. Redditività annuale e pluriennale

### 12.1 Input

- Canone mensile per ciascuno dei 5 contratti:
  - concordati: calcolato (massimo o scelto);
  - libero: inserito.
- Quota di possesso.
- Rendita catastale dell'abitazione e delle pertinenze.
- Valore dell'immobile (per il rendimento) e, facoltativi, prezzo di acquisto e valore finale (per il TIR).
- Spese annue a carico del locatore:
  - condominiali non ripetibili (All. 10);
  - manutenzione straordinaria;
  - assicurazione;
  - attestazione;
  - assistenza o registrazione;
  - APE.
- Mesi di sfitto previsti tra un contratto e l'altro e probabilità di rilascio a ogni scadenza.
- Mesi di morosità con o senza procedura avviata (art. 26 TUIR).
- Orizzonte in anni (predefinito: 8, la durata minima del 4+4 e del 6+2) e tasso di attualizzazione (predefinito 3%).
- Ipotesi di canone al rinnovo:
  - libero: variazione percentuale libera;
  - concordato: nuovi valori dell'Accordo in vigore.
  - Con la cedolare non c'è ISTAT durante il contratto.

### 12.2 Formule per l'anno t

```
Lordo_t     = Σ_mesi_locati canone_mensile
Cedolare_t  = aliquota × max(Lordo_competenza_t − Non_percepiti_art26_t ; rendita×1,05×mesi/12)
IMU_t       = Σ_mesi BI × aliquota_mese × riduzione_mese / 12
Spese_t     = somma spese locatore
Netto_t     = Lordo_t − Cedolare_t − IMU_t − Spese_t
Rend_lordo  = Lordo_t / Valore × 100
Rend_netto  = Netto_t / Valore × 100
VAN         = Σ_t Netto_t / (1+r)^t
TIR         = r tale che −Prezzo + Σ_t Netto_t/(1+r)^t + Valore_finale/(1+r)^T = 0   (solo se forniti prezzo e valore finale)
```

**Competenza e cassa:**
- la cedolare dell'anno t si versa come saldo nell'anno t+1 e acconti; l'IMU si versa nell'anno t;
- il VAN usa la competenza (impostazione predefinita) oppure la cassa (opzione).

### 12.3 Confronto tra i contratti

Per un dato immobile, l'app mostra una tabella con una colonna per ciascuno dei 5 contratti e queste righe:

- canone massimo ammissibile;
- canone scelto;
- cedolare;
- IMU;
- netto annuo;
- netto cumulato su T anni;
- VAN;
- rendimento netto;
- durata minima vincolante (4+4: 8 anni salvo diniego; X+2: X+2 anni);
- detrazione del conduttore;
- adempimenti aggiuntivi (attestazione, dichiarazione IMU).

Esempio di riferimento (TC-FIS-01 e 02), concordato 3+2 contro libero a 650 €:

| | CON_3+2 | LIB_4+4 |
|---|---|---|
| Canone annuo | 6.078,24 | 7.800,00 |
| Cedolare | 607,82 | 1.638,00 |
| IMU (rendita 600) | 362,88 | 1.028,16 |
| Netto annuo | 5.107,54 | 5.133,84 |
| Canone libero di pareggio | — | 647,23 €/mese |

---

## 13. Requisiti funzionali della PWA

### 13.1 Moduli

| ID | Modulo | Descrizione |
|---|---|---|
| F-01 | Anagrafica dell'immobile | Indirizzo, coordinate, dati catastali (categoria, rendita per abitazione e pertinenze), quote dei comproprietari |
| F-02 | Zona | Selezione manuale fra Area 1 rossa, Area 2 blu e Area 3 grigia, senza zona predefinita; mappa, GPS e coordinate solo indicativi (§3, variazione V-01 del 16/12/2026) |
| F-03 | Superfici | Inserimento per categoria, calcolo di S_conv e S_mq, avvisi (§4.2–4.3) |
| F-04 | Dotazioni | Checklist dei 23 elementi con regole di alternatività ed esclusione, calcolo di P, N e subfascia (§4.4–4.5) |
| F-05 | Maggiorazioni | Selezione di b–j con verifica dei presupposti (date, soglie di spesa, compatibilità) (§4.8) |
| F-06 | Canone | Intervallo minimo-massimo per durata, verifica di un canone proposto, bozza dell'All. 8 (§4.10–4.11) |
| F-07 | Fiscalità | Cedolare, IMU per anno e mese, detrazioni del conduttore (§7–9) |
| F-08 | Redditività | Annua e pluriennale, confronto tra i 5 contratti, VAN e TIR (§12) |
| F-09 | Scadenzario | Generazione automatica delle scadenze ed esportazione iCalendar (.ics) (`OBBLIGHI_E_SCADENZE.md`) |
| F-10 | Documenti | Checklist dei documenti per fase (stipula, registrazione, IMU, proroga, cessazione) |
| F-11 | Uffici | Elenco, mappa, chiamata, e-mail, navigazione e orari (`ELENCO_UFFICI.json`). Attribuzione OSM |
| F-12 | Fonti | Ogni risultato mostra le regole e le fonti, con collegamento ai PDF in `FONTI/` e agli URL ufficiali |
| F-13 | Impostazioni | Scelta delle interpretazioni alternative per le regole DUBBIE, anno fiscale, aggiornamento dei pacchetti dati |
| F-14 | Esportazione | PDF o stampa del riepilogo; JSON di import ed export dei dati di una pratica (solo in locale) |

### 13.2 Requisiti non funzionali

- Installabile (manifest e service worker), funzionante offline. Interfaccia in italiano. Layout responsive per telefono Android e desktop.
- Accessibilità WCAG 2.1 AA.
- **Privacy**: i dati restano sul dispositivo (IndexedDB). Nessun invio a server senza consenso esplicito.
- La geocodifica online richiede consenso e va fatta preferibilmente con un servizio che consenta l'uso; in alternativa, inserimento manuale delle coordinate. Il punto ottenuto è solo indicativo e non determina la zona (§3).
- Motore di calcolo deterministico e separato dall'interfaccia, testabile con i casi di `CASI_TEST.md`.
- Dati normativi in file versionati con `valido_dal` e `valido_al`, `fonte` e `sha256` della fonte.
- Avvisi standard: "Stima non vincolante; il canone concordato richiede l'attestazione delle associazioni firmatarie".

### 13.3 Codici di errore e avviso (minimo)

| Codice | Tipo | Condizione |
|---|---|---|
| E-ARR-HI | errore | h) e i) selezionate insieme |
| E-J-SUB | errore | j) selezionata con P < 8 o N < 9 |
| E-BD-CUM | errore | b) e d) positiva selezionate insieme |
| E-C-SOGLIA | errore | c) con spesa documentata ≤ 24 × canone base mensile, o lavori oltre 10 anni |
| E-B-ANNI | errore | b) con costruzione oltre 8 anni prima della stipula |
| E-E-ARREDO | errore | e) con spesa < 5.000 € o acquisto oltre 5 anni prima |
| E-ALT-ELEM | errore | Due sottovoci alternative selezionate (1a+1b, 4a+4b, 5a+5b, 7a+7b) |
| E-FUORI-AMBITO | errore | Contratto, locatore o immobile fuori ambito (§1.2) |
| W-ECCEDENTE | avviso grave | Canone proposto > massimo |
| W-INFERIORE | avviso | Canone proposto < minimo |
| E-ZONA | errore | Concordato senza zona scelta dall'utente: canone non calcolato (§3). Sostituisce W-ZONA-CONFINE, soppresso con la variazione V-01 del 16/12/2026 |
| W-SUP-NONMONO | informativo | S_conv vicino alle soglie 41 o 51 (effetto non monotono) |
| W-CERT-BILATERALE | informativo | Scelte che richiedono la certificazione bilaterale |
| W-APE-ASSENTE | avviso | APE mancante: −5% applicato e sanzioni D.Lgs. 192/2005 |
| W-CEDOLARE-IMPRESA | avviso | Conduttore che agisce nell'impresa o professione (Q-11) |
| W-DATI-SCADUTI | avviso | Anno fiscale senza parametri IMU verificati |

---

## 14. Struttura dati minima (indicativa per F02)

```json
{
  "pratica": {
    "immobile": {"indirizzo": "", "lat": 0, "lon": 0, "zona": null,
                  "catasto": [{"categoria": "A/2", "rendita": 0, "tipo": "abitazione"}],
                  "anno_costruzione": 0, "classe_energetica": "D"},
    "superfici": {"alloggio": 0, "mansarda_alta": 0, "mansarda_bassa": 0, "box": 0,
                   "cantine": 0, "soffitte": 0, "balconi": 0, "terrazze": 0, "area_scoperta": 0},
    "elementi": ["1a", "2", "4b"],
    "maggiorazioni": {"b": 0, "c": 0, "c_spesa": 0, "c_data_lavori": null, "e": 0, "e_spesa": 0,
                       "f": false, "g": false, "arredo": "NESSUNO|H|I", "j": false},
    "riduzione_minimi": {"attiva": false, "motivo": null},
    "contratto": {"tipo": "CON_3+2", "data_stipula": "", "decorrenza": "", "canone_mensile": 0,
                   "cedolare": true, "deposito_mensilita": 0},
    "parti": {"locatori": [{"quota": 1.0}], "conduttori": [{"reddito": 0, "eta": 0}]},
    "economia": {"valore_immobile": 0, "spese_annue": 0, "orizzonte_anni": 8, "tasso": 0.03}
  }
}
```

---

## 15. Tracciabilità con le questioni aperte

Tutte le impostazioni predefinite interpretative sono elencate in `QUESTIONI_NORMATIVE_APERTE.md`, ciascuna con l'alternativa e l'effetto economico. Codex deve implementarle come opzioni configurabili, con l'impostazione predefinita indicata.

---

## 16. Registro delle variazioni della specifica

| ID | Data | Origine | Contenuto | Documenti modificati |
|---|---|---|---|---|
| V-01 | 16/12/2026 | Collaudo F03 (anomalia A-01, grave), correzioni F04, verifica F05; decisione del committente | La zona si sceglie esclusivamente a mano: Area 1 rossa (Centro), Area 2 blu (Semicentro), Area 3 grigia (Periferia). Nessuna zona predefinita: senza scelta i concordati restano sospesi (E-ZONA). Mappa, confini digitalizzati, GPS e coordinate sono solo indicativi. Eliminati il requisito RMSE ≤ 5 m, la doppia verifica umana come condizione, l'avviso W-ZONA-CONFINE entro 25 m e la zona prudente predefinita | `SPECIFICA_FUNZIONALE.md` §3, §13.1 (F-02), §13.2, §13.3, §14; `MATRICE_REGOLE_NORMATIVE.tsv` (R-ZON-01, R-ZON-02); `QUESTIONI_NORMATIVE_APERTE.md` (Q-05); `CASI_TEST.md` §11 (TC-ZON-01…03); `FONTI_NORMATIVE.md` §2; `OBBLIGHI_E_SCADENZE.md` (riga 3); `RAPPORTO_F01.md` |

Non cambiano i valori del canone per zona, le 105 regole come numero e identificativi, le 25 questioni, i 125 casi di prova come identificativi e la matrice delle combinazioni.

### 16.1 Testo originario del §3 (F01, 15/12/2026), superato dalla V-01

Il testo seguente è conservato solo per tracciabilità. Non è più in vigore.

> **3. Determinazione della zona (Accordo cap. I, A-1; All. 0)**
>
> | Area | Nome nell'Accordo | Colore in mappa | Note |
> |---|---|---|---|
> | 1 | Centro | rosso | — |
> | 2 | Semicentro | blu | La legenda della mappa riporta "SEMIPERIFERIA" (Q-03). L'app usa "Area 2 – Semicentro" e cita la discrepanza |
> | 3 | Periferia | nessuna evidenziazione | Tutto il territorio comunale non colorato |
>
> L'**elenco viario** citato dall'Accordo **non è pubblicato** (Q-05). La zona va quindi determinata in uno di questi modi:
>
> 1. **Geolocalizzazione.** Si individua il punto dell'immobile tramite indirizzo, mappa o coordinate GPS e si verifica in quale poligono cade. I poligoni dell'Area 1 e dell'Area 2 vanno **digitalizzati in F02** dalla mappa ufficiale (`FONTI/01_.../All00_Mappa.pdf`, raster) con questi controlli:
>    - georeferenziazione su almeno 6 punti di controllo (incroci riconoscibili);
>    - errore quadratico medio ≤ 5 m;
>    - doppia verifica umana dei confini;
>    - poligoni pubblicati in GeoJSON con metadati sulla fonte.
> 2. **Conferma dell'utente.** L'app mostra la mappa ufficiale ritagliata attorno al punto e chiede di confermare la zona. Se il punto dista meno di 25 m da un confine, la zona va segnalata come **incerta**. In quel caso si suggerisce la verifica presso un'associazione firmataria o il Comune. L'impostazione predefinita prudente usa la zona con i valori più bassi finché l'utente non conferma (Q-05).
>
> Descrizione delle aree, ricavata dall'esame visivo della mappa. È indicativa e non sostituisce la mappa.
>
> - **Area 1 (rosso)**:
>   - centro storico (Piazza Vittorio Veneto, Piazza Cavour, Via Trieste, Piazza d'Armi);
>   - la parte a sud di Corso Torino (Via Demo, Via Midana, Via Juvarra, Piazza Foro Boario, Via Bignone);
>   - a nord fino a Via Paolo Boselli;
>   - l'asse di Via Saluzzo, San Leonardo Murialdo, Via Puccini, Via Carducci fino a Via Toscanini;
>   - il nucleo di **Abbadia Alpina** (Via Nazionale, Via Grosso, Via Valmaggi);
>   - il nucleo di **Riva** (Corso Torino, Via Maestra, Via Monte Albergian, Via Vandalino, Via Fornaci, Via Aurora).
> - **Area 2 (blu)**:
>   - a nord: Via Martiri del XXI, Via Papa Giovanni XXIII, Borgo Losano, Via Santa Lucia, Strada Serena, la zona della stazione e Piazza Europa;
>   - a ovest: Stradale Fenestrelle, Via Brigata Cagliari, l'area dell'ospedale, San Maurizio, San Michele, Tabona, Via Luigi Einaudi, Via Novarea, Via Asiago;
>   - Via Tommaso Giustetto ad Abbadia;
>   - a sud-est: Via Vigone, Via Vecchia di Buriasco, Stradale Poirino, Via Marino, Corso della Costituzione, Via Torrente Lemina;
>   - **Gerbido di Riva**: Via Madre Teresa di Calcutta, Via Sapelli.
> - **Area 3**: tutto il resto del territorio comunale, comprese le frazioni collinari e di pianura non colorate.

Elementi originari superati in altri punti della specifica:

- §13.1, F-02: "Geolocalizzazione e poligoni, conferma, avviso vicino ai confini (§3)".
- §13.3: "W-ZONA-CONFINE | avviso | Punto entro 25 m da un confine di zona".
- §14: `"zona": 1, "zona_confermata": true`.

---

## Appendice A — Legenda di `MATRICE_COMBINAZIONI.tsv`

La matrice è il prodotto cartesiano di:

- durata (4);
- subfascia (3);
- stato energetico ed età dell'edificio (8);
- c, e, f, g (2⁴);
- arredo: nessuno, H, I, H+I (4);
- j (2).

Il totale è **12.288 righe** per i concordati, più 1 riga per il 4+4 libero. Le righe non ammissibili sono mantenute, con il motivo dell'esclusione, così da poter verificare che l'app rifiuti le combinazioni vietate.

| Colonna | Significato |
|---|---|
| `id` | C00001… per i concordati, L00001 per il libero |
| `durata` | 3+2, 4+2, 5+2, 6+2, 4+4 |
| `tipo_contratto` | CONCORDATO_ART2C3 oppure LIBERO_ART2C1 |
| `proroga_anni` | anni di proroga o rinnovo alla prima scadenza |
| `subfascia`, `punteggio_ammesso` | subfascia 1, 2 o 3 e intervallo di P |
| `stato_energetico` | DE = classe D/E; A1A4; ABC; FGNC = F/G/NC o APE assente. Il suffisso `_N` indica un edificio costruito negli ultimi 8 anni (lettera b ammessa). Per A1A4_N e ABC_N si applica solo b (+20) e d vale 0 (non cumulabile); per FGNC_N si applica b (+20) e d (−5) |
| `b_nuova_costruzione_max_pct` | massimo di b (0 o 20) |
| `d_classe_energetica_pct` | valore di d applicato (6, 5, 0, −5) |
| `c_…`, `e_…`, `f_…`, `g_…` | valore massimo della maggiorazione se presente, altrimenti 0 |
| `arredo_h_i`, `arredo_pct` | NESSUNO (0), H (10), I (5), H+I (15, non ammissibile) |
| `j_dotazioni_pct` | 0 o 10 |
| `ammissibile`, `motivo_inammissibilita` | esito delle regole di incompatibilità |
| `certificazione_bilaterale_obbligatoria_per` | maggiorazioni selezionate che richiedono la doppia firma (c, e, j). La riduzione dei minimi e gli elementi 7a, 21, 22, 23 la richiedono a loro volta |
| `elemento17_computabile` | NO se è presente e), h) o i) |
| `perc_min`, `perc_max` | Δ% minimo (−5 solo per F/G/NC) e massimo della combinazione |
| `Zx_Vmin`, `Zx_Vmin_rid10`, `Zx_Vmax` | valori €/mq per la zona x: minimo, minimo ridotto del 10%, massimo |
| `Zx_Vmin_effettivo_min` | Zx_Vmin_rid10 × (1 + perc_min) — minimo assoluto, applicabile solo se la riduzione dei minimi è ammessa |
| `Zx_Vmax_effettivo_max` | Zx_Vmax × (1 + perc_max) — €/mq massimo effettivo |
| `cedolare_aliquota_pct` | 10 per i concordati, 21 per il libero |
| `imu_aliquota_2025_2026_pct`, `imu_riduzione_al_pct`, `imu_aliquota_effettiva_pct` | 0,48 / 75 / 0,36 per i concordati; 1,02 / 100 / 1,02 per il libero |
| `detrazione_conduttore_fascia1_eur`, `…fascia2_eur` | 495,80 / 247,90 per i concordati; 300 / 150 per il libero |
| `codice_rli_tipologia` | L2 per il concordato, L1 per il libero |
| `attestazione_obbligatoria` | SI per i concordati |
| `aggiornamento_istat_con_cedolare` | NO (sospeso) |

Canone massimo mensile per una superficie S_mq: `round2(round2(S_mq × Zx_Vmax) × (1 + perc_max/100))`.
