// Låsregler och framsteg för nivåläget. Ingen React och ingen localStorage här:
// framsteget skickas in som argument, ett objekt { [levelId]: { stars } }, t.ex. { 1: { stars: 3 } }.
// Regeln finns BARA här. Home, LevelSelect och GameScreen anropar samma funktioner (lärdom från ColorFlood).
import { CHAPTER_COUNT, CHAPTER_UNLOCK_SHARE, LEVELS_PER_CHAPTER, TOTAL_LEVELS } from './gameConstants.js'

function isValidLevelId(levelId) {
  return Number.isInteger(levelId) && levelId >= 1 && levelId <= TOTAL_LEVELS
}

function isCleared(progress, levelId) {
  return (progress?.[levelId]?.stars || 0) >= 1
}

/** Kapitlet som nivån ligger i: nivå 1 till 30 är kapitel 1, 31 till 60 kapitel 2 osv. */
export function chapterOf(levelId) {
  return Math.ceil(levelId / LEVELS_PER_CHAPTER)
}

/** Antal klarade nivåer (minst 1 stjärna) som krävs i förra kapitlet: 24 av 30. */
export const CHAPTER_UNLOCK_REQUIRED = Math.floor(LEVELS_PER_CHAPTER * CHAPTER_UNLOCK_SHARE)

/** Antal klarade nivåer (minst 1 stjärna) i ett kapitel. */
export function clearedInChapter(chapterId, progress) {
  const start = (chapterId - 1) * LEVELS_PER_CHAPTER + 1
  let cleared = 0
  for (let id = start; id < start + LEVELS_PER_CHAPTER; id++) {
    if (isCleared(progress, id)) cleared++
  }
  return cleared
}

/** Kapitel 1 är alltid öppet. Andra kapitel öppnas när 80 % (24 av 30) av förra kapitlet är klarat. */
export function isChapterUnlocked(chapterId, progress) {
  if (!Number.isInteger(chapterId) || chapterId < 1 || chapterId > CHAPTER_COUNT) return false
  if (chapterId === 1) return true
  return clearedInChapter(chapterId - 1, progress) >= CHAPTER_UNLOCK_REQUIRED
}

/**
 * Nivå 1 är alltid öppen. Annars är en nivå öppen om förra nivån har minst 1 stjärna.
 * Undantag: första nivån i ett kapitel öppnas redan när kapitlet är upplåst, så man kan hoppa
 * över några svåra nivåer och komma tillbaka senare.
 */
export function isLevelUnlocked(levelId, progress) {
  if (!isValidLevelId(levelId)) return false
  if (levelId === 1) return true
  if (isCleared(progress, levelId - 1)) return true
  const firstInChapter = (levelId - 1) % LEVELS_PER_CHAPTER === 0
  return firstInChapter && isChapterUnlocked(chapterOf(levelId), progress)
}

/** Nästa nivå att spela: första nivån utan stjärnor. Är allt klart blir det sista nivån. */
export function nextLevel(progress) {
  for (let id = 1; id <= TOTAL_LEVELS; id++) {
    if (!isCleared(progress, id)) return id
  }
  return TOTAL_LEVELS
}

/** Slår ihop sparade stjärnor med nya och behåller det bästa. existing kan saknas. */
export function mergeStars(existing, stars) {
  return { stars: Math.max(existing?.stars || 0, stars || 0) }
}
