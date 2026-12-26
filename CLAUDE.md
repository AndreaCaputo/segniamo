# Segniamo – note per Claude Code

App Expo (SDK 58, React Native 0.88, TypeScript) per imparare la LIS in stile gioco. Interfaccia e testi in **italiano**.

## Comandi
- Serve **Node.js 22+**.
- `npm install` · `npx tsc --noEmit` (typecheck) · `npx expo-doctor`
- Sviluppo: `npx expo start` (Expo Go) oppure `npx expo start --web`
- APK Android: `npx eas-cli@latest build -p android --profile preview` (account Expo `frost7337`, progetto `@frost7337/segniamo`)
- Web/iPhone: `npx expo export -p web` poi `npx eas-cli@latest deploy --prod` → https://segniamo.expo.app
  - Se l'indirizzo principale resta alla versione vecchia: `npx eas-cli@latest deploy:alias --prod --id <id-deployment>`
- GitHub Pages: ogni push su `main` prova, costruisce e pubblica (`.github/workflows/deploy.yml`, sotto `/segniamo` tramite `BASE_URL` in `app.config.js`). In `public/` usare solo percorsi relativi.
- Prima di ogni nuova build: aumentare `expo.version` e `expo.android.versionCode` in `app.json`.
- Rilascio APK per gli utenti: allegare l'APK a una GitHub Release (`gh release create vX.Y.Z segniamo-X.Y.Z.apk`).

## Architettura
- **Niente Expo Router**: la navigazione è a stati in `App.tsx` (tab + schermate a pieno schermo). L'AGENTS.md generico di Expo dice il contrario: qui vale questo file.
- `src/state/GameContext.tsx` – reducer unico, salvato in AsyncStorage (`segniamo_state_v1`). Nuovi campi: aggiungerli in `src/state/types.ts` con un default in `initialState` (i salvataggi vecchi vengono uniti con i default).
- `src/data/course.ts` – segni, unità, lezioni (contenuti LIS da far verificare a un insegnante sordo).
- `src/data/hands.ts` + `src/components/Hand.tsx` – mani disegnate in SVG da parametri (dita/pollice/rotazione).
- `src/components/Postcard.tsx` – la "cartolina" del segno (fronte/retro).
- `src/logic/` – generatore esercizi, ripetizione dilazionata (`srs.ts`), missioni (`quests.ts`), serie e traguardi (`streak.ts`), promemoria locali (`reminders.ts`, expo-notifications, non su web).
- `src/theme.ts` – stile "cartolina": usare i token `C`/`F` e `boxShadow` duro, niente colori sparsi.

## Regole
- Niente cuori/energia: l'utente non li vuole.
- Testi brevi e caldi, in italiano; font: Bricolage (titoli), Caveat (scrittura a mano), Nunito (testo).
- Dopo modifiche: `npx tsc --noEmit` e prova nel browser (`--web`, viewport mobile).
