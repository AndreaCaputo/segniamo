# Segniamo 🤟

App in stile "gamification" per imparare la **LIS – Lingua dei Segni Italiana**, per Android e iOS (Expo / React Native).

## Cosa c'è dentro

Stile "cartolina": carta color crema, contorni a inchiostro, ombre nette, francobolli e timbri. Ogni segno imparato è una **cartolina** da collezionare.

- **Viaggio**: percorso a tappe con sentiero tratteggiato, 9 unità (alfabeto, dattilologia, saluti, numeri, pronomi, emozioni, domande, cibo, luoghi), forzieri e ripassi.
- **Cartoline dei segni**: fronte con l'illustrazione animata, retro (si gira toccandola) con spiegazione, forma della mano, luogo, movimento e numero di mani.
- **Esercizi**: nuova cartolina, leggi il segno, trova il segno, vero/falso, abbina, **componi il segno** (forma + luogo + movimento), **dattilologia animata** lettera per lettera (con velocità lenta), compita una parola, pratica allo specchio con la fotocamera.
- **Ripetizione dilazionata**: ogni cartolina ha un livello di padronanza (0–5 francobolli) e torna nel "Ripasso" proprio quando stai per dimenticarla.
- **Sfide**: 3 missioni al giorno con ricompense, **sfida lampo** da 60 secondi, ripasso intelligente, bottega (protezione serie, PE doppi).
- **Ritmo**: le risposte giuste di fila riempiono il misuratore e danno PE bonus.
- **Serie giornaliera** con calendario, traguardi premiati (3, 7, 14, 30… giorni), protezioni, avviso "serie a rischio" e **promemoria serale** via notifica.
- **Obiettivo del giorno** con premio in francobolli.
- **Nessun limite di energia/cuori**: gli errori tornano solo a fine lezione e nei ripassi.
- **Album** delle cartoline raccolte, **classifica** a "mezzi di trasporto" (Bicicletta → Razzo), **diario** con timbri-traguardo.
- Mascotte "Gesto" (una manina che parla), scelta del **colore della pelle** delle mani nei disegni.

## Provarla sul telefono (Android e iPhone)

1. Installa **Expo Go** sul telefono (Play Store o App Store).
2. Sul PC (serve **Node.js 22+**, https://nodejs.org) avvia:

```powershell
powershell -ExecutionPolicy Bypass -File .\avvia-telefono.ps1
```

3. Inquadra il QR code che compare:
   - **Android**: apri Expo Go → "Scan QR code".
   - **iPhone**: apri la Fotocamera e tocca il link che appare.

Telefono e PC devono essere sulla **stessa rete Wi‑Fi**. Se Windows chiede di consentire l'accesso di rete a Node.js, accetta (reti private). Se il telefono non si collega comunque, usa la modalità tunnel:

```powershell
powershell -ExecutionPolicy Bypass -File .\avvia-telefono.ps1 -Tunnel
```

## Installarla sul telefono (senza PC acceso)

Serve un account **Expo** gratuito (https://expo.dev/signup). Una volta creato, accedi dal PC:

```powershell
npx eas-cli@latest login
```

**Android – app vera (APK)**: la build avviene sul cloud di Expo (gratis, ~10-20 minuti). Alla fine ricevi un link/QR: aprilo sul telefono, scarica l'APK e installalo (consenti "installa app sconosciute").

```powershell
npm run build:android
```

**iPhone (e Android) – web app installabile**: pubblica la versione web su un indirizzo `*.expo.app` gratuito. Sul telefono apri il link in Safari (o Chrome) → *Condividi* → **Aggiungi alla schermata Home**: si apre a schermo intero con la sua icona, come un'app.

```powershell
npm run deploy:web
```

Per un'app iPhone "vera" (App Store o TestFlight) Apple richiede l'Apple Developer Program (99 €/anno); poi: `npx eas-cli@latest build -p ios`.

## ⚠️ Contenuti

Le descrizioni dei segni sono un punto di partenza scritto per rendere l'app usabile: la LIS ha **varianti regionali** e alcuni segni potrebbero differire da quelli usati nella tua zona. Prima di pubblicare, fai verificare i contenuti da un insegnante LIS sordo e aggiungi **video reali** (campo `videoUrl` in `src/data/course.ts`).

## Struttura

- `src/data/course.ts` – segni, unità e lezioni (modifica qui per aggiungere contenuti)
- `src/data/hands.ts` – configurazioni della mano usate per i disegni
- `src/logic/lessonGenerator.ts` – generazione degli esercizi
- `src/state/` – stato del gioco e salvataggio
- `src/screens/`, `src/exercises/`, `src/components/` – interfaccia
