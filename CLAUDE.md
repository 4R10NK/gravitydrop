# Gravity Drop: instruktioner för Claude Code

Pusselspel i React 18 + Vite 6 + Tailwind 3, JavaScript (inte TypeScript). Ska bli mobilapp via Capacitor.
Utvecklare: Arion, nybörjare inom apputveckling. Tredje spelet efter ColorFlood (`C:\dev\colorflood`) och Echo Path (`C:\dev\echopath`).
**Hela specen finns i `docs/spec.md`. Läs den del som gäller din uppgift innan du planerar.**

## Arbetssätt
- Förklara vad du gör och varför, steg för steg. Arion vill lära sig. Förklara särskilt lösaren (BFS) ordentligt.
- En uppgift per session. Börja i plan mode och vänta på godkännande innan större ändringar.
- Kör `npm test` och `npm run lint` innan du säger att något är klart.
- **Committa inte.** Claude i Cowork granskar, committar och pushar.
- **Kör aldrig `npm install` själv** i en Linux miljö. Behövs ett nytt paket: lägg till det i `package.json` och säg till Arion att köra `npm install` i PowerShell i `C:\dev\gravitydrop`.
- Svara på svenska, tekniska termer på engelska. Undvik talstreck i text.
- Säg tydligt när du är osäker och vad som är gissning.
- Fråga innan du raderar filer.

## Teknik
- Ingen backend. All data i localStorage via `safeStorage` (kopieras från ColorFlood `src/lib/gameStorage.js`). Alla nycklar har prefix `gravitydrop:`.
- PWA först. Capacitor, AdMob och RevenueCat i fas 6.
- **Inga onödiga beroenden.** Inga Radix paket eller annat från Base44. Framer Motion bara om ren CSS inte räcker för fallanimationerna (fråga först).
- All spellogik i rena funktioner i `src/lib/` utan React, så att den går att testa med Vitest.
- Konstanter (vikter, tider, gränser) i `src/lib/gameConstants.js`, aldrig utspridda i koden.
- Kopiera och anpassa från ColorFlood (eller Echo Path, som redan har anpassat samma delar) i stället för att skriva nytt där det går (tabell i `docs/spec.md` avsnitt 2).

## Designbeslut (ändra inte utan att fråga)
- **Namn:** Gravity Drop. **UI text på engelska.**
- **Tema:** bara ljust. Färger finns som Tailwind tokens i `tailwind.config.js` (`bg`, `board`, `slot`, `terracotta`, `sage`, `ocean`, `mustard`, `plum`, `stone`, `text`, `muted`). Använd tokens, inte egna hexkoder. Blockfärgernas ordning: 1 terracotta, 2 sage, 3 ocean, 4 mustard, 5 plum.
- **Block:** `rounded-block` (10 px), `gap-gap` (4 px), `shadow-block`. Sten: klassen `stone-pattern` i `src/index.css`.
- **Datamodell:** `cell = null | { id, color } | { id, stone: true }`, `grid[r][c]`, `r = 0` överst, gravitation mot `r = n - 1`. Varje block har ett stabilt `id`.
- **Drag:** vrid ↺ (`ccw`) eller ↻ (`cw`), knappar eller svep vänster/höger på brädet. Stenar vrids med brädet.
- **Minsta gruppstorlek: alltid 3**, ortogonalt (inte diagonalt). Kedjor upprepas tills inget mer händer.
- **Låst läge:** någon färg har 1 eller 2 block kvar. Visa en lugn ruta med **Undo** och **Restart**.
- **Startbrädet** är alltid stilla: inga grupper, inga block som svävar.
- **Isblock finns inte** i första versionen (sparas till en uppdatering, beslut 2026-11-27).
- **Nivåer:** 300, 10 kapitel à 30, förgenererade i `src/data/levels.json` av `scripts/generate-levels.mjs` med seedad `mulberry32` (ändra aldrig json filen för hand). Varje nivå sparar `solution`.
- **Par** = kortaste lösningen enligt BFS lösaren. Marginaler sätts snålt (Arion tyckte att ColorFlood först gav för många drag).
- **Ångra i nivåläget:** obegränsad, ett steg i taget, ångrade drag räknas bort i räknaren. Ingen draggräns i nivåläget.
- **Stjärnor:** 3★ på `par`, 2★ på `par + 2` eller färre, 1★ klar.
- **Avslappnat:** inga liv, ingen energi, ingen timer.
- **Ingen dold anpassning.** All hjälp är synlig och spelaren väljer själv (spec avsnitt 6).
- **Ingen pausknapp.** Pågående nivå sparas efter varje drag (bräde, historik för ångra, hjälpläge). Appen startar alltid på menyn.
- **Hjälpläget sparas direkt när det slås på**, även innan första draget.
- **Animationer:** spela upp `steps` från `applyMove` i ordning och lås input tills de är klara. Respektera `prefers-reduced-motion` i spelets egen kod, inte bara med `motion-safe:`.
- **Endless:** draggräns `par + 3`, ingen ångra, en belöningsannons per runda ger +3 drag. ⚑ Give up sparar ingenting.
- **Daily:** seed från UTC datumet, draggräns `par + 4`, ingen ångra, ett försök per dag, ikappspel räknas inte i streaken. Kalendern från ColorFlood återanvänds.
- **Annonser:** inga de första 15 nivåerna, högst var 4:e klarad nivå, minst 2 min mellan, aldrig direkt efter ett låst läge. Remove Ads (`gravitydrop_remove_ads`) tar bort mellanannonser. Mock providers tills fas 6.
- **Ljud görs sist** (fas 7).

## Lärdomar från ColorFlood och Echo Path
- Två Tailwind klasser för samma egenskap (t.ex. `w-full` + `w-auto`) har ingen säker vinnare. Använd en prop.
- Space Grotesk kernar "tt" fel: `.font-heading` har `font-kerning: none` i `src/index.css`.
- Allt ska fungera på 360 px bredd. Knappar minst 44 px höga, vridknapparna minst 64 px.
- Lås och regler som finns på två ställen måste följa samma regel (en funktion, två anrop).
- Claude Code på Windows skriver ibland CRLF. `.gitattributes` (eol=lf) gör om det vid commit.

## Struktur
| Sökväg | Innehåll |
|---|---|
| `docs/spec.md` | Hela specen: regler, algoritmer, nivåer, hjälp, lägen, stil, tester |
| `src/lib/` | Spellogik utan React (fas 1) |
| `src/data/levels.json` | 300 nivåer, skapas av skriptet (fas 3a) |
| `src/lib/progress.js` | Låsregler för nivåer och kapitel (finns BARA här) |
| `src/lib/gameStorage.js` | Sparning i localStorage, alla nycklar `gravitydrop:` |
| `public/` | PWA: manifest, service worker, ikoner. `assets/icon-1024.png` är originalet till App Store |
| `tests/` | Vitest |

## Status
- Fas 0 klar: tomt skal, färgtema, denna fil, spec.
- Fas 1 klar: spelkärnan i `src/lib/` (rng, board, rotate, gravity, groups, move, solver, difficulty, generator) med tester. `fromRows` i board.js bygger testbräden. Lösaren kontrolleras mot brute force.
- Fas 2a klar: router (HashRouter), `progress.js` (låsregler, 24 av 30), `gameStorage.js` (pågående nivå = lista av drag + helpMode, brädet räknas fram igen), Button/Toggle/Overlay, Home med BlockBackground, PWA och ikoner (`assets/icon-1024.png` är originalet, `assets/icon.svg` källan).
- Fas 2b (nästa): annonser och köp (mock), Settings.
- Fas 3a: nivåer och LevelSelect. Fas 3b: GameScreen med animationer. Fas 3c: hjälp och annonser i spelet. Fas 4: Endless och Daily. Fas 5: speltest. Fas 6: Capacitor och annonser. Fas 7: ljud.

## Kommandon
`npm run dev` · `npm test` · `npm run lint` · `npm run build`
