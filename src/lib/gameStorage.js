// All sparning i localStorage. Ingen React här (kopierad från Echo Path, anpassad).
// En nyckel per område, alla med prefix "gravitydrop:", så att inget krockar med andra appar på samma adress.
// Reglerna (lås, bästa stjärnor) ligger i progress.js. Här sparas och läses bara.
import { HELP_MODES, MOVE_DIRS, TOTAL_LEVELS } from './gameConstants.js'
import { mergeStars } from './progress.js'

// localStorage kan kasta fel (privat läge, full lagring, blockerad). Spelet ska inte krascha då.
// Exporteras så att annonser och köp (fas 2b) också kan gå via den.
export const safeStorage = {
  get(key) { try { return window.localStorage.getItem(key) } catch { return null } },
  set(key, value) { try { window.localStorage.setItem(key, value) } catch { /* ignorera */ } },
  remove(key) { try { window.localStorage.removeItem(key) } catch { /* ignorera */ } },
}

export const STORAGE_KEYS = {
  settings: 'gravitydrop:settings',
  progress: 'gravitydrop:progress',
  fails: 'gravitydrop:fails',
  stats: 'gravitydrop:stats',
  activeGame: 'gravitydrop:activeGame',
}

// Det här är inte framsteg och ska finnas kvar efter "Reset all progress".
// Fas 2b: lägg till köpens nycklar (entitlements, mockReceipts) här, så behålls köpen också.
const KEPT_ON_RESET = [STORAGE_KEYS.settings]

/** Läs ett sparat objekt. Saknas det, är JSON trasig eller är det inte ett objekt: null. */
function readJson(key) {
  try {
    const data = JSON.parse(safeStorage.get(key))
    return data && typeof data === 'object' && !Array.isArray(data) ? data : null
  } catch {
    return null
  }
}

function writeJson(key, value) {
  safeStorage.set(key, JSON.stringify(value))
}

// ── Inställningar ─────────────────────────────────────────
const DEFAULT_SETTINGS = { reducedMotion: false, sound: true, colorblind: false }

export function getSettings() {
  return { ...DEFAULT_SETTINGS, ...readJson(STORAGE_KEYS.settings) }
}

/** Sparar bara de fält som skickas in, resten behålls. */
export function saveSettings(settings) {
  writeJson(STORAGE_KEYS.settings, { ...getSettings(), ...settings })
}

// ── Stjärnor per nivå ─────────────────────────────────────
/** { [levelId]: { stars } }. Skickas in i funktionerna i progress.js. */
export function getLevelProgress() {
  return readJson(STORAGE_KEYS.progress) ?? {}
}

/** Sparar stjärnorna bara om de är bättre än förut. Returnerar true om något sparades. */
export function saveLevelStars(levelId, stars) {
  const progress = getLevelProgress()
  const merged = mergeStars(progress[levelId], stars)
  if (merged.stars === (progress[levelId]?.stars || 0)) return false
  writeJson(STORAGE_KEYS.progress, { ...progress, [levelId]: merged })
  return true
}

// ── Omstarter och låsta lägen per nivå (för den öppna hjälpen, fas 3c) ──
export function getFailCount(levelId) {
  return readJson(STORAGE_KEYS.fails)?.[levelId] || 0
}

/** Räkna upp en omstart eller ett låst läge och returnera nya antalet. */
export function recordFail(levelId) {
  const fails = readJson(STORAGE_KEYS.fails) ?? {}
  const count = (fails[levelId] || 0) + 1
  writeJson(STORAGE_KEYS.fails, { ...fails, [levelId]: count })
  return count
}

export function clearFails(levelId) {
  const fails = readJson(STORAGE_KEYS.fails)
  if (!fails?.[levelId]) return
  delete fails[levelId]
  writeJson(STORAGE_KEYS.fails, fails)
}

// ── Statistik ─────────────────────────────────────────────
// levelsCleared: klarade nivåer, totalTurns: alla vridningar, bestChain: längsta kedjan någonsin.
const DEFAULT_STATS = { levelsCleared: 0, totalTurns: 0, bestChain: 0 }

export function getStats() {
  return { ...DEFAULT_STATS, ...readJson(STORAGE_KEYS.stats) }
}

/** Slår ihop med det sparade. bestChain sparas bara om den är längre än den gamla. */
export function updateStats(updates) {
  const current = getStats()
  const next = { ...current, ...updates }
  next.bestChain = Math.max(current.bestChain || 0, updates?.bestChain || 0)
  writeJson(STORAGE_KEYS.stats, next)
}

// ── Pågående nivå ─────────────────────────────────────────
// Bara EN pågående nivå sparas åt gången. Brädet sparas INTE, bara listan av drag sedan start
// (utan ångrade drag). GameScreen räknar fram brädet igen med applyMove från nivåns startbräde,
// så att id:n och ångra blir exakt som innan.
// Hjälpläget sparas direkt när det slås på, även med tom moves (annars kunde man slippa
// "Max 2★" genom att lämna nivån och komma tillbaka).
/** @param {{ levelId: number, moves?: Array<'cw'|'ccw'>, helpMode?: 'none'|'hint'|'easier' }} game */
export function saveActiveGame({ levelId, moves = [], helpMode = 'none' }) {
  writeJson(STORAGE_KEYS.activeGame, { levelId, moves: [...moves], helpMode })
}

function isValidActiveGame(game) {
  return (
    !!game &&
    Number.isInteger(game.levelId) && game.levelId >= 1 && game.levelId <= TOTAL_LEVELS &&
    Array.isArray(game.moves) && game.moves.every(move => MOVE_DIRS.includes(move)) &&
    HELP_MODES.includes(game.helpMode)
  )
}

/**
 * Den sparade pågående nivån, eller null om den saknas eller är trasig.
 * Med levelId: null om den sparade gäller en annan nivå. Utan levelId (Home): vilken nivå som helst.
 * OBS: här kontrolleras inte att dragen går att spela på nivån, det gör GameScreen (fas 3b).
 */
export function getActiveGame(levelId) {
  const game = readJson(STORAGE_KEYS.activeGame)
  if (!isValidActiveGame(game)) return null
  if (levelId != null && game.levelId !== levelId) return null
  return { levelId: game.levelId, moves: [...game.moves], helpMode: game.helpMode }
}

export function clearActiveGame() {
  safeStorage.remove(STORAGE_KEYS.activeGame)
}

// ── Nollställ ─────────────────────────────────────────────
/** Raderar allt framsteg. Det som står i KEPT_ON_RESET behålls (det är inte framsteg). */
export function resetAllProgress() {
  for (const key of Object.values(STORAGE_KEYS)) {
    if (!KEPT_ON_RESET.includes(key)) safeStorage.remove(key)
  }
}
