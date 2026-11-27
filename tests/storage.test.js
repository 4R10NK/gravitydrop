// Sparning (src/lib/gameStorage.js). localStorage finns inte i Node, så vi lägger en påhittad
// på globalThis.window före varje test (samma sätt som Echo Path tests/storage.test.js).
import { beforeEach, describe, expect, it } from 'vitest'
import * as storage from '@/lib/gameStorage'

const DEFAULT_SETTINGS = { reducedMotion: false, sound: true, colorblind: false }
const DEFAULT_STATS = { levelsCleared: 0, totalTurns: 0, bestChain: 0 }

/** Påhittad localStorage. writtenKeys samlar alla nycklar som skrivits. */
function fakeLocalStorage() {
  const data = {}
  const writtenKeys = new Set()
  return {
    data,
    writtenKeys,
    getItem: k => (k in data ? data[k] : null),
    setItem: (k, v) => { writtenKeys.add(k); data[k] = String(v) },
    removeItem: k => { delete data[k] },
  }
}

/** localStorage som kastar fel vid allt (som i privat läge eller när lagringen är full). */
function throwingLocalStorage() {
  const fail = () => { throw new Error('blocked') }
  return { getItem: fail, setItem: fail, removeItem: fail }
}

let ls
beforeEach(() => {
  ls = fakeLocalStorage()
  globalThis.window = { localStorage: ls }
})

describe('safeStorage', () => {
  it('kraschar inte när localStorage kastar fel, och ger standardvärden', () => {
    globalThis.window = { localStorage: throwingLocalStorage() }
    expect(() => {
      storage.saveSettings({ sound: false })
      storage.saveLevelStars(1, 3)
      storage.recordFail(1)
      storage.clearFails(1)
      storage.updateStats({ levelsCleared: 1, bestChain: 3 })
      storage.saveActiveGame({ levelId: 1, moves: ['cw'] })
      storage.clearActiveGame()
      storage.resetAllProgress()
    }).not.toThrow()
    expect(storage.getSettings()).toEqual(DEFAULT_SETTINGS)
    expect(storage.getLevelProgress()).toEqual({})
    expect(storage.getFailCount(1)).toBe(0)
    expect(storage.getStats()).toEqual(DEFAULT_STATS)
    expect(storage.getActiveGame()).toBeNull()
  })

  it('kraschar inte när window saknas helt', () => {
    delete globalThis.window
    expect(() => storage.saveLevelStars(1, 2)).not.toThrow()
    expect(storage.getLevelProgress()).toEqual({})
  })
})

describe('nycklar', () => {
  it('alla nycklar börjar med "gravitydrop:"', () => {
    for (const key of Object.values(storage.STORAGE_KEYS)) expect(key.startsWith('gravitydrop:')).toBe(true)

    storage.saveSettings({ sound: false })
    storage.saveLevelStars(1, 2)
    storage.recordFail(3)
    storage.updateStats({ levelsCleared: 1 })
    storage.saveActiveGame({ levelId: 3, moves: ['ccw'], helpMode: 'hint' })

    expect(ls.writtenKeys.size).toBe(5)
    for (const key of ls.writtenKeys) expect(key.startsWith('gravitydrop:')).toBe(true)
  })
})

describe('inställningar', () => {
  it('har standardvärden och sparar bara ändrade fält', () => {
    expect(storage.getSettings()).toEqual(DEFAULT_SETTINGS)
    storage.saveSettings({ colorblind: true })
    expect(storage.getSettings()).toEqual({ ...DEFAULT_SETTINGS, colorblind: true })
    storage.saveSettings({ reducedMotion: true })
    expect(storage.getSettings()).toEqual({ reducedMotion: true, sound: true, colorblind: true })
  })
})

describe('saveLevelStars', () => {
  it('sparar bara förbättringar', () => {
    expect(storage.saveLevelStars(1, 2)).toBe(true)
    expect(storage.saveLevelStars(1, 1)).toBe(false)
    expect(storage.saveLevelStars(1, 2)).toBe(false)
    expect(storage.getLevelProgress()[1]).toEqual({ stars: 2 })
    expect(storage.saveLevelStars(1, 3)).toBe(true)
    expect(storage.getLevelProgress()[1]).toEqual({ stars: 3 })
  })

  it('rör inte andra nivåer', () => {
    storage.saveLevelStars(1, 3)
    storage.saveLevelStars(2, 1)
    expect(storage.getLevelProgress()).toEqual({ 1: { stars: 3 }, 2: { stars: 1 } })
  })
})

describe('omstarter och låsta lägen', () => {
  it('räknas per nivå och kan nollställas', () => {
    expect(storage.recordFail(4)).toBe(1)
    expect(storage.recordFail(4)).toBe(2)
    expect(storage.getFailCount(4)).toBe(2)
    expect(storage.getFailCount(5)).toBe(0)
    storage.clearFails(4)
    expect(storage.getFailCount(4)).toBe(0)
  })
})

describe('statistik', () => {
  it('slår ihop uppdateringar med det sparade', () => {
    storage.updateStats({ levelsCleared: 2 })
    storage.updateStats({ totalTurns: 15 })
    expect(storage.getStats()).toEqual({ levelsCleared: 2, totalTurns: 15, bestChain: 0 })
  })

  it('bestChain sparar bara det högsta värdet', () => {
    storage.updateStats({ bestChain: 3 })
    storage.updateStats({ bestChain: 2 })
    expect(storage.getStats().bestChain).toBe(3)
    storage.updateStats({ levelsCleared: 1 }) // utan bestChain: den gamla behålls
    expect(storage.getStats().bestChain).toBe(3)
    storage.updateStats({ bestChain: 5 })
    expect(storage.getStats().bestChain).toBe(5)
  })
})

describe('pågående nivå', () => {
  it('sparar moves och helpMode och läser tillbaka dem', () => {
    const game = { levelId: 12, moves: ['cw', 'ccw', 'cw'], helpMode: 'easier' }
    storage.saveActiveGame(game)
    expect(storage.getActiveGame(12)).toEqual(game)
    expect(storage.getActiveGame()).toEqual(game) // utan levelId, som Home gör
  })

  it('sparar hjälpläget direkt, även med tom moves', () => {
    storage.saveActiveGame({ levelId: 7, moves: [], helpMode: 'hint' })
    expect(storage.getActiveGame(7)).toEqual({ levelId: 7, moves: [], helpMode: 'hint' })
  })

  it('har standardvärden för moves och helpMode', () => {
    storage.saveActiveGame({ levelId: 7 })
    expect(storage.getActiveGame(7)).toEqual({ levelId: 7, moves: [], helpMode: 'none' })
  })

  it('sparar en kopia av listan, inte samma lista', () => {
    const moves = ['cw']
    storage.saveActiveGame({ levelId: 2, moves })
    moves.push('ccw')
    expect(storage.getActiveGame(2).moves).toEqual(['cw'])
  })

  it('ger null för en annan nivå', () => {
    storage.saveActiveGame({ levelId: 12 })
    expect(storage.getActiveGame(13)).toBeNull()
  })

  it('ger null för trasig data och okända drag', () => {
    const key = storage.STORAGE_KEYS.activeGame
    const bad = [
      '{inte json',
      'null',
      '[]',
      JSON.stringify({ levelId: 3, moves: 'cw', helpMode: 'none' }), // moves är inte en lista
      JSON.stringify({ levelId: 3, moves: ['cw', 'up'], helpMode: 'none' }), // okänt drag
      JSON.stringify({ levelId: 3, moves: ['cw', null], helpMode: 'none' }),
      JSON.stringify({ levelId: 3, moves: ['cw'], helpMode: 'tip' }), // okänt hjälpläge
      JSON.stringify({ levelId: 3, moves: ['cw'] }), // hjälpläge saknas
      JSON.stringify({ levelId: 301, moves: [], helpMode: 'none' }),
      JSON.stringify({ levelId: 0, moves: [], helpMode: 'none' }),
      JSON.stringify({ levelId: '3', moves: [], helpMode: 'none' }),
      JSON.stringify({ moves: [], helpMode: 'none' }),
    ]
    for (const raw of bad) {
      ls.data[key] = raw
      expect(storage.getActiveGame(), raw).toBeNull()
      expect(storage.getActiveGame(3), raw).toBeNull()
    }
  })

  it('kan rensas', () => {
    storage.saveActiveGame({ levelId: 2, moves: ['cw'] })
    storage.clearActiveGame()
    expect(storage.getActiveGame()).toBeNull()
  })
})

describe('resetAllProgress', () => {
  it('raderar allt framsteg men behåller inställningarna', () => {
    const settings = { sound: false, reducedMotion: true, colorblind: true }
    storage.saveSettings(settings)
    storage.saveLevelStars(1, 3)
    storage.recordFail(2)
    storage.updateStats({ levelsCleared: 1, bestChain: 4 })
    storage.saveActiveGame({ levelId: 2, moves: ['ccw'], helpMode: 'easier' })

    storage.resetAllProgress()

    expect(storage.getSettings()).toEqual(settings)
    expect(storage.getLevelProgress()).toEqual({})
    expect(storage.getFailCount(2)).toBe(0)
    expect(storage.getStats()).toEqual(DEFAULT_STATS)
    expect(storage.getActiveGame()).toBeNull()
  })
})
