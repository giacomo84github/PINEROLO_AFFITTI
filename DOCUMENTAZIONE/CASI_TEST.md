# CASI DI PROVA — Collaudo indipendente (fase F01 → F02)

Scopo: casi di prova con risultati attesi **esatti**, ricavati dalle regole di `SPECIFICA_FUNZIONALE.md` e `MATRICE_REGOLE_NORMATIVE.tsv`. Servono a collaudare il motore di calcolo che sarà realizzato da Codex, senza dipendere dal suo codice.

I valori attesi sono stati calcolati con un'implementazione di riferimento indipendente in aritmetica decimale (non inclusa nel repository) e ricontrollati a mano sui casi principali.

## Convenzioni

- Impostazioni predefinite (interpretazioni prudenti) salvo diversa indicazione. **ALT** indica l'esito con l'interpretazione alternativa (vedi `QUESTIONI_NORMATIVE_APERTE.md`).
- Importi in euro, 2 decimali, arrotondamento commerciale a metà verso l'alto a ogni passaggio (Specifica §4.9).
- Superfici in mq con 2 decimali. S_conv è la superficie convenzionale (C-1); S_mq è la superficie dopo la maggiorazione a).
- Δ% è la somma algebrica delle maggiorazioni b)…j).
- Ogni caso indica tra parentesi quadre le regole verificate.
- Criterio di superamento: uguaglianza esatta al centesimo per gli importi e al giorno per le date; per i messaggi, il codice d'errore o d'avviso indicato.

---

## 1. Superfici (TC-SUP)

| ID | Input | S_conv atteso | S_mq atteso | Note e regole |
|---|---|---|---|---|
| TC-SUP-01 | alloggio 60; balconi 8; cantina 6; box 15 | 75,50 | 80,40 | 60 + 0,25·14 + 0,80·15; fascia 67–80 → 80,40 [R-SUP-01..03, R-MAG-A] |
| TC-SUP-02 | alloggio 41 | 41,00 | 53,30 | +30% |
| TC-SUP-03 | alloggio 41,5 | 41,50 | 51,88 | +25% (51,875 → 51,88). Avviso W-SUP-NONMONO |
| TC-SUP-04 | alloggio 51 | 51,00 | 63,75 | +25% |
| TC-SUP-05 | alloggio 51,5 | 51,50 | 61,80 | +20%. W-SUP-NONMONO |
| TC-SUP-06 | alloggio 67 | 67,00 | 80,40 | +20% |
| TC-SUP-07 | alloggio 67,5 | 67,50 | 80,40 | minimo convenzionale |
| TC-SUP-08 | alloggio 80 | 80,00 | 80,40 | minimo convenzionale |
| TC-SUP-09 | alloggio 80,2 | 80,20 | **80,20** (ALT: 80,40) | Q-06 |
| TC-SUP-10 | alloggio 90 | 90,00 | 90,00 | nessuna maggiorazione |
| TC-SUP-11 | alloggio 30; giardino esclusivo 400 | 60,00 | 72,00 | area scoperta 0,10·400 = 40, limitata a 30 [R-SUP-04] |
| TC-SUP-12 | mansarda: 50 mq con h ≥ 1,60 e 10 mq con h < 1,60 | 52,50 | 63,00 | [R-SUP-05] |
| TC-SUP-13 | alloggio 45; soffitta 10; terrazzo 20 | 52,50 | 63,00 | |
| TC-SUP-14 | alloggio 100; box 18; cantina 8; cortile esclusivo 150 | 131,40 | 131,40 | 100 + 14,40 + 2 + 15 |
| TC-SUP-15 | alloggio 50; posto auto coperto non chiuso 12 | 50,00 (ALT: 59,60) | 62,50 (ALT: 71,52) | coefficiente non disciplinato: 0 (ALT 0,80) [Q-12] |

### Tolleranza C-2 (TC-SUP-T)

| ID | Superficie in contratto | Superficie reale | Δ% | Canone da modificare? |
|---|---|---|---|---|
| TC-SUP-T1 | 60,00 | 61,00 | 1,67 | NO (≤ 2%, unità ≤ 67) |
| TC-SUP-T2 | 70,00 | 73,00 | 4,29 | SÌ (> 4%) |
| TC-SUP-T3 | 70,00 | 72,80 | 4,00 | NO (limite incluso) |
| TC-SUP-T4 | 67,00 | 68,30 | 1,94 | NO |
| TC-SUP-T5 | 67,00 | 68,50 | 2,24 | SÌ |

---

## 2. Punteggio e subfascia (TC-PUN)

| ID | Elementi (All. 1) | P | N | Subfascia | j) ammessa? | Note |
|---|---|---|---|---|---|---|
| TC-PUN-01 | 1a, 2, 4b, 6a, 8, 10, 11, 12, 13 | 8,0 | 9 | 1 | SÌ | |
| TC-PUN-02 | 4a, 6c, 8, 13 | 2,0 | 4 | 3 | NO | |
| TC-PUN-03 | 1b, 4b, 6a, 8, 13, 14 | 4,5 | 6 | 2 | NO | limite inferiore della subfascia 2 |
| TC-PUN-04 | 4b, 6a, 11, 12, 13, 14 | 5,5 | 6 | 2 | NO | limite superiore della subfascia 2 |
| TC-PUN-05 | 4b, 6a, 8, 11, 12, 13, 14 | 6,0 | 7 | 1 | NO | |
| TC-PUN-06 | 1a, 2, 3, 4b, 5a, 6a, 9, 10 | 8,0 | 8 | 1 | **NO** (N < 9) | |
| TC-PUN-07 | 1b, 2, 4a, 6c, 8, 10, 11, 12, 13 | 6,5 | 9 | 1 | **NO** (P < 8) | |
| TC-PUN-08 | 6d, 23 (certificato), 4b, 13 | 2,5 | 3 | 3 | NO | regola k): 6d + 23 = 1 punto [Q-07] |
| TC-PUN-09 | 6a, 6d, 4b | 2,0 (ALT: 3,0) | 2 (ALT: 3) | 3 | NO | elemento 6 = massimo delle sottovoci [Q-07] |
| TC-PUN-10a | 7a senza certificazione bilaterale | 0,0 | 0 | 3 | NO | 7a non valido |
| TC-PUN-10b | 7a con certificazione bilaterale | 0,5 | 1 | 3 | NO | |
| TC-PUN-11 | 17, 4b, 6a, 13 con maggiorazione i) | 2,5 | 3 | 3 | NO | 17 escluso (senza i: 3,5 e 4) |
| TC-PUN-12 | 17, 4b, 6a, 13 con maggiorazione e) | 2,5 (ALT: 3,5) | 3 (ALT: 4) | 3 | NO | [Q-08] |
| TC-PUN-13 | 13, 14, 15 × 2 | 2,5 | 3 | 3 | NO | 0,5 + 1 + 0,5·2 |
| TC-PUN-14 | 1a e 1b insieme | — | — | — | — | errore **E-ALT-ELEM** |
| TC-PUN-15 | 1a, 2, 3, 4b, 5a, 6a, 9, 10, 11, 12, 13, 14, 20 | 12,5 | 13 | 1 | SÌ | |

---

## 3. Canone concordato (TC-CAN)

| ID | Durata, zona, subfascia | S_mq | V €/mq | Δ% (composizione) | Canone base mensile | Canone mensile | Canone annuo |
|---|---|---|---|---|---|---|---|
| TC-CAN-01 | 3+2, Z1, sub1 | 80,40 | 5,00 (max) | +26 = d A1 6 + f 2,5 + g 2,5 + i 5 + j 10 | 402,00 | **506,52** | **6.078,24** |
| TC-CAN-02 | 6+2, Z3, sub2 | 63,00 | 3,80 (max) | −5 (d classe F) | 239,40 | **227,43** | **2.729,16** |
| TC-CAN-03 | 4+2, Z2, sub3, riduzione dei minimi (parenti) | 72,00 | 1,35 (minimo ridotto) | 0 | 97,20 | **97,20** | **1.166,40** |
| TC-CAN-04 | 5+2, Z1, sub1, costruito 3 anni fa, classe A2 | 131,40 | 5,20 (max) | +20 (solo b; d non cumulabile) | 683,28 | **819,94** | **9.839,28** |
| TC-CAN-07 | 6+2, Z3, sub1, costruito 5 anni fa, classe G | 90,00 | 4,30 (max) | +15 = b 20 − d 5 (ALT: +20) | 387,00 | **445,05** (ALT: 464,40) | **5.340,60** (ALT: 5.572,80) |
| TC-CAN-09 | 3+2, Z1, sub1, massimo teorico | 80,40 | 5,00 | +60 = b 20 + c 10 + e 5 + f 2,5 + g 2,5 + h 10 + j 10 | 402,00 | **643,20** | **7.718,40** |
| TC-CAN-11 | 3+2, Z1, sub2, alloggio 41 mq | 53,30 | 4,50 (max) | +7,5 = d ABC 5 + f 2,5 | 239,85 | **257,84** | **3.094,08** |
| TC-CAN-12 | 4+2, Z2, sub3, riduzione dei minimi, classe F | 72,00 | 1,35 | −5 | 97,20 | **92,34** (minimo effettivo) | 1.108,08 |

### Verifica di conformità (TC-CAN-V)

| ID | Configurazione | Canone proposto | Esito atteso |
|---|---|---|---|
| TC-CAN-05 | 3+2, Z2, sub2, S_mq 80,40, nessuna maggiorazione (massimo 4,00 → 321,60) | 400,00 €/mese | **W-ECCEDENTE**: eccedenza 78,40 €/mese, 940,80 €/anno |
| TC-CAN-06 | come TC-CAN-05 (minimo 2,00 → 160,80) | 150,00 €/mese | **W-INFERIORE** |
| TC-CAN-10 | come TC-CAN-01 (Δ% +26) | 450,00 €/mese | CONFORME; V implicito = 4,4421 €/mq |
| TC-CAN-13 | come TC-CAN-01 | 506,52 | CONFORME (limite incluso) |
| TC-CAN-14 | come TC-CAN-01 | 506,53 | W-ECCEDENTE (0,01 €) |

### Presupposti delle maggiorazioni (TC-CAN-P)

| ID | Caso | Esito atteso |
|---|---|---|
| TC-CAN-08a | c): canone base 321,60 (S 80,40 × V 4,00); spesa documentata 7.000 € | **E-C-SOGLIA** (soglia 24 × 321,60 = 7.718,40) |
| TC-CAN-08b | come sopra, spesa 8.000 € | c) ammessa, fino a +10% |
| TC-CAN-08c | come sopra, spesa 7.718,40 € | **E-C-SOGLIA** (serve "superare") |
| TC-CAN-08d | c) con lavori ultimati 11 anni prima della stipula | **E-C-SOGLIA** |

---

## 4. Errori e incompatibilità (TC-ERR)

| ID | Input | Esito atteso |
|---|---|---|
| TC-ERR-01 | h) e i) insieme | E-ARR-HI |
| TC-ERR-02 | j) con P = 7,5 e N = 10 | E-J-SUB |
| TC-ERR-03 | j) in subfascia 2 | E-J-SUB |
| TC-ERR-04 | b) (costruito 2 anni fa) e d) classe A1 +6% insieme | E-BD-CUM |
| TC-ERR-05 | b) con costruzione 10 anni prima della stipula | E-B-ANNI |
| TC-ERR-06 | e) con spesa per l'arredo di 4.000 € | E-E-ARREDO |
| TC-ERR-07 | e) con acquisto 6 anni prima | E-E-ARREDO |
| TC-ERR-08 | locatore società di capitali | E-FUORI-AMBITO |
| TC-ERR-09 | contratto transitorio art. 5 c. 1 | E-FUORI-AMBITO |
| TC-ERR-10 | b) al 25% | errore di range (max 20) |
| TC-ERR-11 | APE assente | W-APE-ASSENTE; d = −5% applicato |
| TC-ERR-12 | conduttore società che loca per un proprio dipendente, cedolare | W-CEDOLARE-IMPRESA |

---

## 5. Cedolare secca (TC-CED)

| ID | Caso | Atteso |
|---|---|---|
| TC-CED-01 | concordato, canone annuo 6.078,24, locatore unico | cedolare 10% = **607,82** |
| TC-CED-02 | libero 4+4, canone 650/mese → 7.800,00 | 21% = **1.638,00** |
| TC-CED-03 | concordato 6.078,24, due comproprietari al 50%, entrambi in cedolare | **303,91** ciascuno |
| TC-CED-04 | concordato, decorrenza 01/02/2026, canone 506,52/mese, primo anno di opzione | 2026: base 5.571,72 → cedolare **557,17**; acconto 2026 = 0; saldo entro 30/06/2027. Acconti 2027: **222,87** entro 30/06/2027 (cod. 1840) e **334,30** entro 30/11/2027 (cod. 1841) |
| TC-CED-05a | cedolare dell'anno precedente 50,00 | nessun acconto (≤ 51,65) |
| TC-CED-05b | cedolare dell'anno precedente 200,00 | acconto unico **200,00** entro 30/11 |
| TC-CED-05c | cedolare dell'anno precedente 300,00 | **120,00** entro 30/06 e **180,00** entro 30/11 |
| TC-CED-06 | concordato, canone 1.200/anno, rendita 1.500 | base = max(1.200 ; 1.575) = 1.575 → **157,50** [R-CED-08] |
| TC-CED-07 | libero, 500/mese; intimazione di sfratto per morosità notificata il 01/09; settembre–dicembre non percepiti | base 4.000,00 → **840,00** [R-CED-09] |
| TC-CED-08 | concordato in cedolare; richiesta di aggiornamento ISTAT del 75% (B-2) | aggiornamento **non applicabile** (sospeso, art. 3 c. 11) |

---

## 6. IMU (TC-IMU)

Base imponibile con rendita 600 = 600 × 1,05 × 160 = **100.800,00**.

| ID | Caso | Atteso |
|---|---|---|
| TC-IMU-01 | concordato, tutto il 2026, rendita 600 | 100.800 × 0,48% × 75% = **362,88** |
| TC-IMU-02 | libero, tutto il 2026, rendita 600 | 100.800 × 1,02% = **1.028,16** |
| TC-IMU-03 | concordato con decorrenza 16/03/2026; in precedenza sfitto da meno di 12 mesi | marzo conta (16 giorni > 15,5): 10 mesi agevolati **302,40** + 2 mesi all'1,02% **171,36** = **473,76** |
| TC-IMU-04 | come sopra, decorrenza 17/03/2026 | marzo non agevolato (15 giorni): 9 mesi **272,16** + 3 mesi **257,04** = **529,20** |
| TC-IMU-05 | concordato: abitazione (rendita 600) + box C/6 (rendita 100) + secondo box C/6 (rendita 80) | abitazione + 1° C/6: 117.600 × 0,36% = **423,36**; 2° C/6: 13.440 × 1,02% = **137,09** (ALT con 75%: 102,82); totale **560,45** [Q-16] |
| TC-IMU-06 | come TC-IMU-01, comproprietà al 50% | **181,44** per ciascuno |
| TC-IMU-07 | concordato, conduttore **non** residente per tutto l'anno | 100.800 × 1,02% × 75% = **771,12** (ALT: 362,88) [Q-15] |
| TC-IMU-08 | anno 2026: aliquota concordato | 0,48% (prospetto 2025 ID 741 prorogato) [Q-25] |
| TC-IMU-09 | anno 2027 senza prospetto pubblicato entro il 28/10/2027 | ultime aliquote efficaci (0,48% / 1,02%) e avviso W-DATI-SCADUTI se non verificato [Q-01] |
| TC-IMU-10 | scadenze IMU 2027 | acconto 16/06/2027; saldo 16/12/2027 |

---

## 7. Detrazioni del conduttore (TC-DET)

| ID | Contratto | Reddito complessivo | Altri dati | Detrazione attesa |
|---|---|---|---|---|
| TC-DET-01 | concordato | 14.000,00 | abitazione principale, 12 mesi | **495,80** |
| TC-DET-02 | concordato | 20.000,00 | | **247,90** |
| TC-DET-03 | concordato | 35.000,00 | | **0,00** |
| TC-DET-04 | libero | 14.000,00 | | **300,00** |
| TC-DET-05 | libero | 20.000,00 | | **150,00** |
| TC-DET-06 | concordato | 12.000,00 | 25 anni, canone annuo 6.000 | **1.200,00** (giovani; prevale su 495,80) |
| TC-DET-07 | libero | 12.000,00 | 25 anni, canone annuo 4.000 | **991,60** (20% = 800 < 991,60) |
| TC-DET-08 | libero | 12.000,00 | 25 anni, canone annuo 12.000 | **2.000,00** (limite massimo) |
| TC-DET-09 | concordato | 14.000,00 | 7 mesi di abitazione principale | **289,22** |
| TC-DET-10 | concordato | 15.493,71 | | **495,80** (limite incluso) |
| TC-DET-11 | concordato | 15.493,72 | | **247,90** |
| TC-DET-12 | concordato | 12.000,00 | 31 anni compiuti, canone 6.000 | **495,80** (giovani esclusa: 31 anni compiuti) |

---

## 8. Date e scadenze (TC-DAT)

| ID | Input | Atteso |
|---|---|---|
| TC-DAT-01 | firma 10/01/2026, decorrenza 01/02/2026 | termine di registrazione **09/02/2026** |
| TC-DAT-02 | firma 15/03/2026, decorrenza 01/03/2026 | termine **31/03/2026** (dalla decorrenza, anteriore) |
| TC-DAT-03 | 3+2 con decorrenza 01/02/2026 | 1ª scadenza **31/01/2029**; disdetta (art. 3) entro **31/07/2028**; proroga fino al **31/01/2031**; RLI proroga entro **02/03/2029**; comunicazione per il rinnovo entro **31/07/2030**; senza comunicazione rinnovo fino al **31/01/2033** |
| TC-DAT-04 | 4+4 con decorrenza 01/02/2026 | 1ª scadenza **31/01/2030**; diniego del rinnovo entro **31/07/2029**; 2ª scadenza **31/01/2034**; comunicazione entro **31/07/2033** |
| TC-DAT-05 | 6+2 con decorrenza 01/02/2026 | 1ª scadenza **31/01/2032**; RLI proroga entro **01/03/2032** (anno bisestile); fine proroga **31/01/2034** |
| TC-DAT-06 | 4+2 con decorrenza 01/02/2026, RLI proroga | termine 02/03/2030 (sabato) → **04/03/2030** |
| TC-DAT-07 | 3+2 con decorrenza 31/08/2026 | 1ª scadenza **30/08/2029**; disdetta entro **28/02/2029** (il 30 febbraio non esiste) |
| TC-DAT-08 | registrazione effettiva 05/02/2026 | comunicazione al conduttore e all'amministratore entro **06/04/2026**; residenza del conduttore entro **07/03/2026**; termine dopo la diffida: 30 giorni dalla diffida |
| TC-DAT-09 | contratto concordato con decorrenza nel 2026 | dichiarazione IMU e sostitutiva entro **30/06/2027** |
| TC-DAT-10 | 5+2 con decorrenza 01/02/2026 | 1ª scadenza **31/01/2031**; RLI proroga 02/03/2031 (domenica) → **03/03/2031** |

---

## 9. Redditività (TC-RED)

Ipotesi comuni: rendita 600; locatore unico; nessuna spesa; 12 mesi locati; nessun aggiornamento (cedolare).

| ID | Caso | Atteso |
|---|---|---|
| TC-RED-01 | CON_3+2 di TC-CAN-01 contro LIB_4+4 a 650 €/mese, anno 2026 | Netto concordato = 6.078,24 − 607,82 − 362,88 = **5.107,54**; netto libero = 7.800,00 − 1.638,00 − 1.028,16 = **5.133,84** |
| TC-RED-02 | come sopra, 5 anni costanti | cumulato: concordato **25.537,70**; libero **25.669,20** |
| TC-RED-03 | come sopra, VAN su 5 anni al 3% (flussi di fine anno) | concordato **23.391,04**; libero **23.511,48** |
| TC-RED-04 | rendimento netto su un valore di 150.000 € | concordato **3,41%**; libero **3,42%** |
| TC-RED-05 | canone libero di pareggio rispetto al concordato di TC-RED-01 | **647,23 €/mese** |
| TC-RED-06 | libero a 650 €, 2 mesi di sfitto nell'anno (sfitto da meno di 12 mesi) | lordo 6.500,00; cedolare 1.365,00; IMU 1.028,16; netto **4.106,84** |
| TC-RED-07 | come TC-RED-01, con 8 anni costanti | cumulato: concordato **40.860,32**; libero **41.070,72** |

---

## 10. Matrice delle combinazioni (TC-MAT)

| ID | Verifica su `MATRICE_COMBINAZIONI.tsv` | Atteso |
|---|---|---|
| TC-MAT-01 | numero di righe dati | 12.289 (12.288 concordati + 1 libero) |
| TC-MAT-02 | righe con `ammissibile = SI` tra i concordati | 6.144 |
| TC-MAT-03 | riga C00252 | 3+2, sub1, DE_N, c, e, f, g, H, j → perc_max 60,0; Z1_Vmax_effettivo_max 8,00 |
| TC-MAT-04 | massimo di `perc_max` tra le righe ammissibili | 60,0 |
| TC-MAT-05 | righe con `arredo_h_i = H+I` | tutte `ammissibile = NO` |
| TC-MAT-06 | righe con `j_dotazioni_pct = 10` e subfascia 2 o 3 | tutte `ammissibile = NO` |
| TC-MAT-07 | `Z1_Vmax` per 4+2 sub2 | 4,60 |
| TC-MAT-08 | `Zx_Vmin_rid10` per sub1, sub2, sub3 | 2,25; 1,80; 1,35 |

Il motore dell'app, applicato a ogni riga ammissibile con S_mq = 100, deve produrre:
- canone mensile massimo = round2(100 × Zx_Vmax × (1 + perc_max/100));
- canone mensile minimo = round2(round2(100 × Zx_Vmin_rid10) × (1 + perc_min/100)).

Questo controllo incrociato deve passare su tutte le 6.144 righe ammissibili.

---

## 11. Zona (TC-ZON)

Casi riscritti con la variazione V-01 del 16/12/2026 (Specifica §3 e §16). Gli identificativi sono invariati.

| ID | Situazione | Atteso |
|---|---|---|
| TC-ZON-01 | nuova pratica, nessuna zona scelta; immobile di TC-CAN-01 (80,40 mq, subfascia 1) con canone proposto di 400 €/mese per il 3+2 | 3+2, 4+2, 5+2, 6+2: **E-ZONA**, nessun minimo, massimo, proiezione né bozza dell'All. 8; 4+4 calcolato |
| TC-ZON-02 | pratica senza zona; punto impostato con GPS o coordinate all'ospedale E. Agnelli (44,8827029; 7,3196319), poi con un tocco sulla carta | il punto si sposta; **nessuna** zona selezionata o proposta; nessun avviso di confine; i concordati restano in E-ZONA |
| TC-ZON-03 | scelta manuale dell'Area 2 blu, poi modifica delle coordinate, poi "Annulla scelta" | dopo la scelta: valori dell'Area 2 (immobile di TC-CAN-01, 3+2 subfascia 1: valore base massimo 4,50 €/mq invece di 5,00 dell'Area 1); la modifica delle coordinate non cambia la zona; dopo l'annullamento: E-ZONA |

Casi originari F01, superati dalla V-01 e conservati per tracciabilità:

- `TC-ZON-01` (F01): Municipio, Piazza Vittorio Veneto 1 (44,8873035; 7,3323154) → Area 1 per geolocalizzazione.
- `TC-ZON-02` (F01): punto a meno di 25 m da un confine digitalizzato → W-ZONA-CONFINE; zona proposta = quella con valori inferiori.
- `TC-ZON-03` (F01): punto fuori dal territorio comunale → errore "fuori ambito".
- Indicazione F01: almeno 20 ulteriori punti di zona, di cui 10 vicino ai confini, verificati da due persone (Q-05). Non più richiesta.
