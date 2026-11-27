// Låsregler och framsteg (src/lib/progress.js). Framsteget är påhittat, ingen localStorage behövs.
import { describe, expect, it } from 'vitest'
import {
  CHAPTER_UNLOCK_REQUIRED, chapterOf, clearedInChapter, isChapterUnlocked, isLevelUnlocked, mergeStars, nextLevel,
} from '@/lib/progress'

/** Framsteg där nivåerna from..to är klarade med 1 stjärna. */
function cleared(from, to, stars = 1) {
  const progress = {}
  for (let id = from; id <= to; id++) progress[id] = { stars }
  return progress
}

describe('chapterOf', () => {
  it('30 nivåer per kapitel', () => {
    expect(chapterOf(1)).toBe(1)
    expect(chapterOf(30)).toBe(1)
    expect(chapterOf(31)).toBe(2)
    expect(chapterOf(300)).toBe(10)
  })
})

describe('clearedInChapter', () => {
  it('räknar bara nivåer med minst 1 stjärna i rätt kapitel', () => {
    expect(CHAPTER_UNLOCK_REQUIRED).toBe(24)
    expect(clearedInChapter(1, { ...cleared(1, 5), 6: { stars: 0 }, 31: { stars: 3 } })).toBe(5)
  })
})

describe('isLevelUnlocked', () => {
  it('nivå 1 är alltid öppen', () => {
    expect(isLevelUnlocked(1, {})).toBe(true)
  })

  it('nivå 2 öppnas först när nivå 1 har minst 1 stjärna', () => {
    expect(isLevelUnlocked(2, {})).toBe(false)
    expect(isLevelUnlocked(2, { 1: { stars: 0 } })).toBe(false)
    expect(isLevelUnlocked(2, { 1: { stars: 1 } })).toBe(true)
  })

  it('första nivån i kapitel 2 öppnas vid 24 av 30 klarade i kapitel 1, men inte vid 23', () => {
    expect(isLevelUnlocked(31, cleared(1, 23))).toBe(false)
    expect(isLevelUnlocked(31, cleared(1, 24))).toBe(true)
  })

  it('bara första nivån i kapitlet öppnas av kapitelregeln', () => {
    expect(isLevelUnlocked(32, cleared(1, 24))).toBe(false)
  })

  it('räknar klarade nivåer var som helst i förra kapitlet (man får hoppa över)', () => {
    expect(isLevelUnlocked(31, cleared(7, 30))).toBe(true)
  })

  it('ogiltiga nivåer är aldrig öppna', () => {
    expect(isLevelUnlocked(0, {})).toBe(false)
    expect(isLevelUnlocked(301, cleared(1, 300))).toBe(false)
    expect(isLevelUnlocked(1.5, {})).toBe(false)
    expect(isLevelUnlocked('2', cleared(1, 1))).toBe(false)
  })
})

describe('isChapterUnlocked', () => {
  it('kapitel 1 är alltid öppet, kapitel 2 kräver 24 klarade i kapitel 1', () => {
    expect(isChapterUnlocked(1, {})).toBe(true)
    expect(isChapterUnlocked(2, cleared(1, 23))).toBe(false)
    expect(isChapterUnlocked(2, cleared(1, 24))).toBe(true)
  })

  it('kapitel 3 tittar bara på kapitel 2', () => {
    expect(isChapterUnlocked(3, cleared(1, 30))).toBe(false)
    expect(isChapterUnlocked(3, cleared(31, 54))).toBe(true)
  })

  it('okända kapitel är låsta', () => {
    expect(isChapterUnlocked(0, {})).toBe(false)
    expect(isChapterUnlocked(11, cleared(1, 300))).toBe(false)
  })
})

describe('nextLevel', () => {
  it('är 1 när inget är klarat', () => {
    expect(nextLevel({})).toBe(1)
  })

  it('är första nivån utan stjärnor, även om senare nivåer är klarade', () => {
    expect(nextLevel({ 1: { stars: 3 }, 2: { stars: 1 }, 4: { stars: 2 } })).toBe(3)
  })

  it('är sista nivån när allt är klarat', () => {
    expect(nextLevel(cleared(1, 300))).toBe(300)
  })

  it('är alltid en öppen nivå', () => {
    const progress = { ...cleared(1, 24), 26: { stars: 1 } }
    expect(isLevelUnlocked(nextLevel(progress), progress)).toBe(true)
  })
})

describe('mergeStars', () => {
  it('behåller bästa antalet stjärnor', () => {
    expect(mergeStars({ stars: 3 }, 1)).toEqual({ stars: 3 })
    expect(mergeStars({ stars: 1 }, 2)).toEqual({ stars: 2 })
  })

  it('fungerar utan sparade stjärnor', () => {
    expect(mergeStars(undefined, 2)).toEqual({ stars: 2 })
    expect(mergeStars(null, 0)).toEqual({ stars: 0 })
  })
})
