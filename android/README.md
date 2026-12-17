# Pinerolo Affitti per Android

L’APK usa la stessa interfaccia e lo stesso motore di calcolo della versione web. Il sistema richiesto è Android 8 o successivo con Android System WebView aggiornato. L’app usa un’origine HTTPS locale servita dai file dell’APK. Non richiede GitHub Pages o un account. Al primo avvio, anche senza rete, sono inclusi calcoli, carta dell’Accordo, rubrica e strumenti di esportazione.

## Anteprima F06 · 1.2.2-f06 (codice 10)

Usa `npm run apk:preview` per generare **Pinerolo-Affitti-F06.apk** e `node android/test-apk.mjs android/build/Pinerolo-Affitti-F06.apk` per verificarlo. Il nome visualizzato è **Affitti · F06**, l’identificativo è `io.github.giacomo84github.pineroloaffitti.anteprima`. La 1.2.2 aggiorna l’anteprima 1.2.1 con la stessa firma. L’anteprima ha un archivio separato e coesiste con la versione 1.0.0. Per spostare i dati usa il backup JSON. Vedi la [guida rapida](../GUIDA_RAPIDA_UTENTE.md).

## Uso e aggiornamenti

- Apri il file APK sul dispositivo e scegli **Installa**. Se Android lo richiede e riconosci la provenienza del file, consenti temporaneamente l’installazione dall’app che lo ha aperto. Puoi revocare il permesso dopo l’installazione.
- L’app si apre sulla panoramica. Scegli **Nuova pratica** e seleziona la zona con uno dei tre pulsanti. Il GPS è facoltativo e sposta il punto solo su richiesta.
- **Salva** conserva le pratiche nell’app. Per trasferirle dal browser o da un altro telefono, crea un backup JSON per ciascuna e usa **Le mie pratiche → Importa JSON**. Conserva una copia al sicuro. Cancellare i dati dell’app o disinstallarla rimuove le pratiche.
- Le esportazioni PDF, XLSX, JSON e iCalendar usano il selettore di destinazione Android. Scegli una cartella del dispositivo per mantenere il file in locale. Per leggere un PDF serve un visualizzatore compatibile.
- In **Regole e fonti** scegli i documenti da conservare offline. Il pulsante di download crea una copia interna all’app. Premendo il nome del file puoi salvarne una copia esterna. Il pacchetto contiene solo l’indice delle 77 fonti e dei 9 documenti F01. L’app verifica ogni documento con SHA-256 prima di usarlo.
- Gli aggiornamenti si installano manualmente aprendo il nuovo APK firmato con la stessa chiave, senza disinstallare la versione precedente. Esporta prima i backup JSON.

## Compilazione locale

Usare Node 24, npm, JDK 17 o 21, zip, SDK Android con piattaforma 35 e Build Tools 35.0.0. Le variabili indicano percorsi del computer di compilazione. La chiave privata deve restare esterna al repository. L’alias della chiave PKCS12 è `pinerolo`.

```sh
export ANDROID_HOME=/percorso/sdk
export PINEROLO_KEYSTORE=/percorso/privato/firma.p12
export PINEROLO_PASSWORD_FILE=/percorso/privato/password
npm ci
npm test
npm run apk
npx playwright install chromium
node android/test-apk.mjs
```

Per Chromium di sistema si può indicare il percorso con `CHROMIUM`. Lo script di compilazione verifica firma e allineamento e produce `android/build/Pinerolo-Affitti.apk`. Per gli aggiornamenti mantenere l’identificativo del pacchetto e incrementare `versionCode` e `versionName` nel manifest. Conservare una copia privata della chiave e della relativa password. Non includerle fra i file da distribuire.

## Provenienza e test

- `android/sources.json` fissa la revisione pubblica del repository da cui recuperare i documenti, oltre all’impronta dell’indice. Quando cambiano le fonti pubblicare i documenti aggiornati, rigenerare l’indice con `npm run build`, controllare le impronte dei file remoti e aggiornare revisione e impronta SHA-256 di `dist/archivio.json`. La compilazione Android si interrompe se l’indice non coincide.
- Le sole richieste di rete interne ammesse sono le fonti scelte dall’utente, il livello stradale opzionale di OpenStreetMap e la ricerca dell’indirizzo tramite Photon solo su richiesta. I collegamenti esterni si aprono nelle applicazioni di sistema. Non vengono caricati script remoti. L’app non richiede permessi di accesso generale ai file e disattiva il backup automatico delle pratiche.
- `android/test-apk.mjs` prova le risorse estratte dall’APK in Chromium con un canale di salvataggio simulato e richieste alle fonti servite dalle copie del repository. Controlla anche il rifiuto di un file alterato. Sul dispositivo verificare separatamente primo avvio offline, pulsante Indietro, selettore Android, GPS e ripristino delle pratiche.
