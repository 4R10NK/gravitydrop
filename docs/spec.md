# Gravity Drop: spec

Källa: projektdokumentet `claude/prompt-gravity-drop.md`, med Arions beslut från 2026-11-27 inarbetade.
Designbesluten i `CLAUDE.md` gäller före allt här om något skulle krocka.

## 1. Beslut 2026-11-27
| Fråga | Beslut |
|---|---|
| Namn | Gravity Drop |
| Tema | Bara ljust |
| Minsta gruppstorlek | Alltid 3 |
| Isblock | Sparas till en uppdatering (inte med i första versionen) |
| Nivåer | 300 (10 kapitel à 30) |
| Ångra i nivåläget | Obegränsad, ett steg i taget |
| Kapitel 7 | Fler stenar i stället för isblock: 6×6, 4 färger, 3 till 5 stenar, par 5 till 9 |
| UI språk | Engelska (som Echo Path) |

## 2. Återanvänd från `C:\dev\colorflood\src` (kopiera och anpassa)
Echo Path (`C:\dev\echopath\src`) har redan anpassat flera av delarna till ett nytt spel. Titta där också.

| Del | Filer i ColorFlood | Anpassning för Gravity Drop |
|---|---|---|
| Sparning | `lib/gameStorage.js` | Nya nycklar med prefix `gravitydrop:` |
| Annonser | `lib/ads/`, `lib/adManager.js`, `components/AdHost.jsx`, `components/game/AdModal.jsx` | Samma regler, se avsnitt 8 |
| Köp | `lib/purchases/`, `hooks/usePurchases.js` | Produkt `gravitydrop_remove_ads` |
| Öppen hjälp | `lib/helpRules.js` | Nya hjälpsteg, se avsnitt 6 |
| Daily | `lib/daily.js`, `hooks/useDaily.js`, `pages/DailyChallenge.jsx` | Kalendern som den är, nytt bräde per dag |
| UI | `components/Button.jsx`, `Toggle.jsx`, `game/Overlay.jsx`, `pages/Settings.jsx` | Nytt färgtema, se avsnitt 9 |
| PWA | `public/manifest.webmanifest`, `public/sw.js`, ikoner | Nytt namn, färg och ikon |
| Nivågenerering | mönstret i `lib/levelgen/` + `scripts/generate-levels.mjs` | Ny generator och BFS lösare, se avsnitt 5 |
| Par med lösare | `solver.js` mönstret | Samma idé: par = kortaste lösningen |
| Seedad slump | `mulberry32` | Samma funktion |

## 3. Teknik
* React + Vite + Tailwind, JavaScript (inte TypeScript), Vitest för tester, ESLint.
* Ingen backend. All data i localStorage via `safeStorage`.
* PWA först (hemskärmsikon, offline). Capacitor, AdMob och RevenueCat i fas 6.
* Inga onödiga beroenden. Framer Motion är okej om det behövs för fallanimationerna, annars ren CSS (fråga Arion först).
* All spellogik i rena funktioner i `src/lib/` utan React, så att den går att testa.

## 4. Spelidén och reglerna

**Kort:** Ett kvadratiskt bräde med färgade block. Spelaren vrider hela brädet 90° åt vänster eller höger. Gravitationen drar alltid neråt på skärmen, så blocken faller. När tre eller fler block av samma färg hamnar bredvid varandra försvinner de. Målet är att tömma brädet på så få vridningar som möjligt.

### Grundregler
1. Brädet är `n×n` (5×5 i början, upp till 7×7).
2. En ruta är **tom**, ett **block** med färg, eller (från kapitel 3) en **sten** som aldrig faller och aldrig försvinner.
3. **Drag:** vrid ↺ (moturs, `ccw`) eller ↻ (medurs, `cw`). Svep vänster/höger på brädet gör samma sak.
4. Efter vridningen faller alla block rakt ner tills de landar på botten, en sten eller ett annat block.
5. **Matchning:** en grupp av **3 eller fler** block i samma färg som sitter ihop **ortogonalt** (inte diagonalt) försvinner. Minsta gruppstorlek är alltid 3, i alla kapitel.
6. Efter att en grupp försvunnit faller blocken igen, och nya grupper kan bildas (**kedja**). Upprepas tills inget mer händer.
7. **Vinst:** inga färgade block kvar (stenar får finnas kvar).
8. **Låst läge:** om någon färg har 1 eller 2 block kvar går nivån aldrig att klara (färger byts aldrig). Visa då en lugn ruta: "This can't be solved anymore" med knapparna **Undo** och **Restart**.
9. Startbrädet är alltid "stilla": inga grupper och inga block som svävar.

### Varianter som låses upp i senare kapitel
* **Stenar** (kapitel 3): fasta hinder som delar upp kolumner.
* **Fler färger** (3 i början, upp till 5).
* **Större bräde** (6×6, 7×7).
* **Isblock:** inte med i första versionen (beslut 2026-11-27). Kan komma i en uppdatering.

Varje ny variant introduceras med en enkel förklaringsruta första gången (en mening + en liten animerad demo).

## 5. Algoritmer

### 5.1 Datamodell
```js
// cell: null (tom) | { id, color } (block) | { id, stone: true }
// grid[r][c], r = 0 är översta raden på skärmen, gravitation mot r = n - 1
```
Varje block har ett **stabilt `id`** så att React kan animera samma block när det flyttar sig.

### 5.2 Vridning
Säkert (standardformler för kvadratisk matris):
```
rotateCW(g):  out[r][c] = g[n - 1 - c][r]
rotateCCW(g): out[r][c] = g[c][n - 1 - r]
```
Stenar vrids med brädet (de sitter fast i brädet, inte i rummet).

### 5.3 Gravitation (med stenar)
```
function applyGravity(g):
  moves = []
  for c in 0..n-1:
    floor = n - 1                       // lägsta lediga raden
    for r from n-1 down to 0:
      cell = g[r][c]
      if cell is stone: floor = r - 1; continue
      if cell is block:
        if r != floor: g[floor][c] = cell; g[r][c] = null; moves.push({ id, from: r, to: floor, c })
        floor--
  return moves                          // används till animationen
```

### 5.4 Hitta grupper
```
function findGroups(g, minSize = 3):
  seen = set; groups = []
  for each block cell not in seen:
    flood fill (BFS) over orthogonal neighbors with same color
    if group.size >= minSize: groups.push(group)
  return groups
```
Flood fill är samma idé som i ColorFlood, återanvänd gärna.

### 5.5 Ett helt drag
```
function applyMove(grid, dir):
  g = dir == "cw" ? rotateCW(grid) : rotateCCW(grid)
  steps = []                              // för animationen, i ordning
  steps.push({ type: "rotate", dir })
  steps.push({ type: "fall", moves: applyGravity(g) })
  chain = 0
  loop:
    groups = findGroups(g)
    if groups is empty: break
    chain++
    remove all cells in groups
    steps.push({ type: "clear", groups, chain })
    steps.push({ type: "fall", moves: applyGravity(g) })
  return { grid: g, steps, won: noBlocksLeft(g), stuck: isStuck(g) }

function isStuck(g):
  counts = count blocks per color
  return any count in {1, 2}
```
`applyMove` får aldrig ändra det bräde som skickas in (ångra och lösaren behöver det oförändrat).

### 5.6 Lösare (BFS) och par
Varje läge har bara 2 drag (↺ och ↻), så BFS är billig. Med djup 14 är det högst cirka 32 000 lägen (säkert: 2^15). Lägen upprepas ofta, så verkligt antal blir mycket lägre.

```
function solve(start, maxDepth = 14):
  queue = [{ grid: start, path: [] }]
  visited = { hash(start) }
  stats = { explored: 0, stuck: 0 }
  while queue not empty:
    { grid, path } = queue.shift()
    if path.length >= maxDepth: continue
    for dir in ["ccw", "cw"]:
      res = applyMove(grid, dir)
      stats.explored++
      if res.won: return { solution: [...path, dir], par: path.length + 1, stats }
      if res.stuck: stats.stuck++; continue
      h = hash(res.grid)
      if h in visited: continue
      visited.add(h); queue.push({ grid: res.grid, path: [...path, dir] })
  return { solution: null, stats }
```
* `hash(grid)`: sträng av färger och stenar rad för rad, **utan id** (två lägen med samma färger är samma läge).
* Använd en index pekare i stället för `queue.shift()` om det blir långsamt.

**Tips under spelet** = kör `solve()` från nuvarande läge och visa första draget. Kör det i en Web Worker om det tar mer än cirka 50 ms på iPhonen (mät först).

### 5.7 Nivågenerering
```
function generateLevel({ n, colors, blocksPerColor, stones, parRange, rng }):
  repeat up to 500 attempts:
    g = empty n×n
    place `stones` stones at random cells (not in the top row)
    for each color: place blocksPerColor blocks at random empty cells
    applyGravity(g)                       // gör brädet stilla
    if findGroups(g) not empty: continue  // startbrädet får inte ha grupper
    res = solve(g, parRange.max)
    if not res.solution: continue
    if res.par < parRange.min: continue
    return { grid: g, par: res.par, solution: res.solution, difficulty: score(res) }
```
* `blocksPerColor` är 3 till 6 (aldrig 1 eller 2).
* Spara även `solution` i `levels.json`, då kan testerna och Playwright spela igenom nivån.

### 5.8 Svårighetsmått
```
difficulty = par * 1.0
           + (stats.stuck / stats.explored) * 6   // hur många vägar som leder till låst läge
           + (colors - 3) * 1.5
           + stones * 0.3
           + (n - 5) * 1.0
```
Vikterna är en **gissning**. Justera efter speltest (fas 5). Skriv dem som konstanter i `src/lib/gameConstants.js`.

### 5.9 Nivåer
* **300 nivåer i 10 kapitel à 30.** Förgenereras av `scripts/generate-levels.mjs` till `src/data/levels.json` med seedad `mulberry32` (samma som i ColorFlood).
* Inom varje kapitel följer svårigheten samma båge som ColorFlood: lugn start, stigning, topp, andningspaus, svår topp, boss.

| Kapitel | Bräde | Färger | Stenar | Par | Nytt |
|---|---|---|---|---|---|
| 1 | 5×5 | 3 | 0 | 1 till 3 | Grunderna |
| 2 | 5×5 | 3 | 0 | 2 till 5 | Kedjor |
| 3 | 5×5 | 3 | 1 till 2 | 3 till 6 | Stenar |
| 4 | 6×6 | 4 | 0 till 2 | 3 till 7 | Större, fler färger |
| 5 | 6×6 | 4 | 2 till 4 | 4 till 8 | Fler stenar |
| 6 | 6×6 | 5 | 1 till 3 | 4 till 9 | 5 färger |
| 7 | 6×6 | 4 | 3 till 5 | 5 till 9 | Stenlabyrint (i stället för isblock) |
| 8 | 7×7 | 4 | 2 till 5 | 5 till 10 | 7×7 |
| 9 | 7×7 | 5 | 3 till 6 | 6 till 11 | Blandat |
| 10 | 7×7 | 5 | 4 till 7 | 7 till 13 | Allt |

Lärdom från ColorFlood: Arion tyckte att det första förslaget gav för många drag. Sätt marginalerna snålt från början.

## 6. Avslappnat spel och öppen hjälp

Beslut som gäller precis som i ColorFlood:
* **Ingen dold anpassning.** Spelet fuskar aldrig åt eller mot spelaren i hemlighet. All hjälp är synlig och spelaren väljer själv.
* Spelet ska vara **avslappnat**. Inga liv, ingen energi, ingen timer.
* **Ingen pausknapp.** Appen startar alltid på menyn.

### Drag och stjärnor (nivåläge)
* Ingen draggräns i nivåläget. Spelaren kan vrida hur mycket som helst.
* **Ångra** är gratis och obegränsad (ett steg i taget). Räknaren visar antal vridningar i nuvarande läge (ångrade drag räknas bort).
* 3★: klar på `par` vridningar.
* 2★: klar på `par + 2` eller färre.
* 1★: klar.

### Hjälpsteg (byggs på `helpRules.js`)
| När | Hjälp |
|---|---|
| Efter 3 omstarter eller låsta lägen | **Hint:** en pil visar nästa bästa drag (en gång) |
| Efter 4 | **Make it easier:** pilen visas inför varje drag. Max 2★ |
| Via belöningsannons | **Show solution:** hela lösningen steg för steg |

Hjälpläget sparas direkt när det slås på, även innan första draget (lärdom från ColorFlood).

## 7. Spellägen

### Nivåer
Som ovan. Pågående nivå sparas efter varje drag (bräde, historik för ångra, hjälpläge).

### Endless
* Slumpade lösbara bräden som blir svårare (genereras i appen med `generateLevel`, i en Web Worker om det behövs).
* Varje bräde har en draggräns `par + 3`. Ingen ångra.
* Överskrids gränsen eller blir det låst läge tar rundan slut. **En gång per runda** kan spelaren se en belöningsannons för att få +3 drag.
* Poäng = antal tömda bräden. Kedjor ger bonus (+1 per kedja över 1).
* ⚑ Give up sparar ingenting (samma som ColorFlood).

### Daily
* Seedas från UTC datumet (`daily.js`). Alla spelare får samma bräde samma dag.
* Draggräns `par + 4` (samma som ColorFlood Daily), ingen ångra.
* Ett försök per dag. Missade dagar kan spelas ikapp men räknas inte i streaken.
* Återanvänd kalendern med månadsmätare från ColorFlood rakt av.

## 8. Annonser och köp (som ColorFlood)
* Inga annonser de första 15 nivåerna.
* Högst var 4:e klarade nivå, minst 2 min mellan, aldrig direkt efter ett låst läge.
* Annonser även i Endless.
* Köpet **Remove Ads** (`gravitydrop_remove_ads`) tar bort mellanannonser (belöningsannonser är kvar som frivilliga).
* Mock providers tills fas 6, byts med `VITE_AD_PROVIDER` och `VITE_PURCHASE_PROVIDER`.

## 9. Visuell stil

**Känsla:** varmt, taktilt, som lerblock på ett papper. Bara ljust tema.

| Token | Värde | Används till |
|---|---|---|
| `bg` | `#F4EFE6` | Bakgrund |
| `board` | `#E6DDCF` | Brädet |
| `slot` | `#DCD1C0` | Tom ruta |
| `terracotta` | `#D9734E` | Färg 1 |
| `sage` | `#7FA77A` | Färg 2 |
| `ocean` | `#4E7FA8` | Färg 3 |
| `mustard` | `#E0B44C` | Färg 4 |
| `plum` | `#8C5A8C` | Färg 5 |
| `stone` | `#6E6A64` | Sten (med diagonal randning, klassen `stone-pattern`) |
| `text` | `#2E2A25` | Text |
| `muted` | `#8A8276` | Sekundär text |

* **Färgblindläge** (switch i Settings): varje färg får också en symbol (● ▲ ■ ◆ ✚). Det är en **gissning** att färgerna går att skilja åt i gråskala, testa med ett simuleringsverktyg.
* **Typsnitt:** Space Grotesk för rubriker (med `font-kerning: none`), Inter för brödtext.
* **Block:** rundade hörn 10 px, 4 px mellanrum, mjuk skugga nedåt (`0 3px 0 rgba(0,0,0,0.15)`) så att de ser ut som klossar.
* **Kontroller:** två stora knappar ↺ och ↻ under brädet (minst 64 px), ångra uppe till vänster, räknare "Turns 3 / Par 4" uppe i mitten. Svep på brädet fungerar också.

### Animationer (viktigt för känslan)
1. **Vrid:** hela brädet roterar ±90° med CSS `transform` på 260 ms (ease out).
2. Vid `transitionend`: stäng av transition, nollställ transform och rendera det vridna brädet. Det ser likadant ut, så inget hopp syns. Gör bytet i samma `requestAnimationFrame` för att undvika flimmer.
3. **Fall:** varje block glider till sin nya rad med `translateY`, 30 ms fördröjning per rad nerifrån (staggered), lätt studs i slutet.
4. **Clear:** gruppen pulserar (skala 1 → 1,15 → 0) på 220 ms. Vid kedja visas "Chain ×2" kort.
5. Spela upp `steps` från `applyMove` i ordning. **Lås input** tills alla steg är klara.
6. Respektera `prefers-reduced-motion`: hoppa över studs och använd kortare tider.
* Allt ska fungera på 360 px bredd. Brädet tar max 92 % av skärmbredden och är alltid kvadratiskt.
* Ljud görs sist: ett mjukt "klonk" när block landar, en stigande ton per kedja.

## 10. Faser

| Fas | Innehåll |
|---|---|
| 0 | Skal i `C:\dev\gravitydrop`, repo, `CLAUDE.md`, denna spec |
| 1 | Spelkärnan i `src/lib/`: rotation, gravitation, grupper, applyMove, lösare, generator, svårighet, tester |
| 2 | Skalet från ColorFlood: sparning, UI komponenter, PWA, Home, Settings, annonser och köp (mock) |
| 3a | Nivåskriptet, 300 nivåer i `levels.json`, LevelSelect |
| 3b | GameScreen med animationer, svep, ångra, stjärnor, sparning per drag |
| 3c | Hjälpen, rutan för låst läge, förklaringsrutor, mellanannonser |
| 4 | Endless och Daily, Playwright genomspelning |
| 5 | Speltest med Arion, justera vikter, par och marginaler |
| 6 | Capacitor, AdMob, RevenueCat (samma väg som ColorFlood fas 4) |
| 7 | Ljud |

## 11. Tester och acceptanskriterier

Minst dessa Vitest tester:
1. `rotateCW` fyra gånger ger tillbaka samma bräde. `rotateCW` följt av `rotateCCW` likaså.
2. `applyGravity`: block faller till botten, landar på stenar, och stenar flyttar sig aldrig.
3. `findGroups`: 3 i rad hittas, 2 i rad hittas inte, diagonalt räknas inte, L form med 3 räknas.
4. Kedja: ett handgjort bräde där en clear ger en andra clear ger `chain == 2`.
5. `isStuck` är sann när en färg har 1 eller 2 block kvar.
6. `solve` hittar kortaste lösningen på 5 handgjorda bräden med känt par.
7. Varje nivå i `levels.json`: startbrädet är stilla, har inga grupper, och den sparade `solution` tömmer brädet på exakt `par` drag.
8. Generatorn med samma seed ger samma nivå.
9. Medelsvårigheten per kapitel ökar från kapitel 1 till 10.
10. Daily: samma datum ger samma bräde, olika datum ger olika.
11. Ångra återställer exakt föregående läge (inklusive id:n).
12. Stjärnor och hjälpregler enligt avsnitt 6.

Klart när:
* Alla tester gröna och lint ren.
* Går att spela nivå 1 till 300, Endless och Daily på iPhone i Safari.
* Animationerna flyter på iPhonen (ingen hackighet vid 7×7 med kedjor). Testas med Arion.
* Tipset (lösaren) svarar på under 100 ms på iPhonen, annars flyttas det till en Web Worker.
* En automatisk genomspelning med Playwright (som i ColorFlood) klarar 20 slumpade nivåer genom att spela den sparade `solution`.
