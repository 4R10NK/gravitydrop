import { describe, expect, it } from 'vitest'
import { hashGrid, isStone, noBlocksLeft } from '../src/lib/board.js'
import { generateLevel } from '../src/lib/generator.js'
import { applyGravity } from '../src/lib/gravity.js'
import { findGroups } from '../src/lib/groups.js'
import { applyMove } from '../src/lib/move.js'
import { mulberry32 } from '../src/lib/rng.js'

// Parametrar från spec 5.9.
const CHAPTERS = [
  { name: 'kapitel 1', n: 5, colors: 3, stones: 0, parRange: { min: 1, max: 3 } },
  { name: 'kapitel 4', n: 6, colors: 4, stones: 2, parRange: { min: 3, max: 7 } },
  { name: 'kapitel 10', n: 7, colors: 5, stones: 5, parRange: { min: 7, max: 13 } },
]

describe('generateLevel', () => {
  it.each(CHAPTERS)('$name: giltig nivå', ({ n, colors, stones, parRange }) => {
    const level = generateLevel({
      n,
      colors,
      blocksPerColor: [3, 5],
      stones,
      parRange,
      rng: mulberry32(42),
    })
    const { grid, par, solution } = level

    expect(level.n).toBe(n)
    expect(level.colors).toBe(colors)
    expect(level.stones).toBe(stones)
    expect(grid).toHaveLength(n)

    // Stilla och utan grupper.
    expect(applyGravity(grid).moves).toEqual([])
    expect(findGroups(grid)).toEqual([])

    // Stenar: rätt antal och aldrig i översta raden (stenar flyttar sig aldrig vid fall,
    // så det som gäller efter fallet gällde också före).
    const stoneCells = grid.flatMap((row, r) => row.flatMap((cell, c) => (isStone(cell) ? [[r, c]] : [])))
    expect(stoneCells).toHaveLength(stones)
    expect(stoneCells.every(([r]) => r > 0)).toBe(true)

    // Varje färg har minst 3 och högst 5 block.
    const counts = {}
    for (const row of grid) for (const cell of row) if (cell && !cell.stone) counts[cell.color] = (counts[cell.color] ?? 0) + 1
    expect(Object.keys(counts)).toHaveLength(colors)
    for (const count of Object.values(counts)) {
      expect(count).toBeGreaterThanOrEqual(3)
      expect(count).toBeLessThanOrEqual(5)
    }

    // par inom parRange och solution tömmer brädet på exakt par drag.
    expect(par).toBeGreaterThanOrEqual(parRange.min)
    expect(par).toBeLessThanOrEqual(parRange.max)
    expect(solution).toHaveLength(par)
    let g = grid
    solution.forEach((dir, i) => {
      g = applyMove(g, dir).grid
      expect(noBlocksLeft(g)).toBe(i === par - 1)
    })
    expect(typeof level.difficulty).toBe('number')
  })

  it('samma seed ger samma nivå, olika seed ger olika', () => {
    const params = { n: 5, colors: 3, blocksPerColor: [3, 5], stones: 1, parRange: { min: 2, max: 5 } }
    const a = generateLevel({ ...params, rng: mulberry32(7) })
    const b = generateLevel({ ...params, rng: mulberry32(7) })
    const c = generateLevel({ ...params, rng: mulberry32(8) })
    expect(b).toEqual(a)
    expect(hashGrid(c.grid)).not.toBe(hashGrid(a.grid))
  })

  it('blocksPerColor som tal ger exakt det antalet per färg', () => {
    const { grid } = generateLevel({ n: 5, colors: 3, blocksPerColor: 4, stones: 0, parRange: { min: 1, max: 6 }, rng: mulberry32(1) })
    const counts = {}
    for (const row of grid) for (const cell of row) if (cell) counts[cell.color] = (counts[cell.color] ?? 0) + 1
    expect(counts).toEqual({ 1: 4, 2: 4, 3: 4 })
  })

  it('kastar om blocksPerColor kan bli 1 eller 2', () => {
    const base = { n: 5, colors: 3, stones: 0, parRange: { min: 1, max: 3 }, rng: mulberry32(1) }
    expect(() => generateLevel({ ...base, blocksPerColor: 2 })).toThrow()
    expect(() => generateLevel({ ...base, blocksPerColor: [2, 4] })).toThrow()
  })

  it('kastar ett tydligt fel med parametrarna när ingen nivå hittas', () => {
    // par 1 går inte med 5 färger på 5×5 (ett drag kan inte rensa allt här), så alla försök misslyckas.
    expect(() =>
      generateLevel({ n: 5, colors: 5, blocksPerColor: 3, stones: 0, parRange: { min: 1, max: 1 }, rng: mulberry32(1) }),
    ).toThrow(/hittade ingen nivå.*"colors":5/)
  })
})
