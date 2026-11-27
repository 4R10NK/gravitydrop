import { describe, expect, it } from 'vitest'
import { difficulty } from '../src/lib/difficulty.js'

describe('difficulty', () => {
  it('rätt värde för ett handräknat exempel', () => {
    // par 5 * 1.0             = 5
    // stuck 25 / 100 * 6      = 1.5
    // (4 färger - 3) * 1.5    = 1.5
    // 2 stenar * 0.3          = 0.6
    // (6 - 5) * 1.0           = 1
    // summa                   = 9.6
    const d = difficulty({ par: 5, stats: { explored: 100, stuck: 25 }, n: 6, colors: 4, stones: 2 })
    expect(d).toBeCloseTo(9.6)
  })

  it('kvoten räknas som 0 när explored är 0', () => {
    const d = difficulty({ par: 0, stats: { explored: 0, stuck: 0 }, n: 5, colors: 3, stones: 0 })
    expect(d).toBe(0)
  })
})
