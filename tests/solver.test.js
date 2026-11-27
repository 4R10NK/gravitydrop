import { describe, expect, it } from 'vitest'
import { createEmpty, fromRows, noBlocksLeft } from '../src/lib/board.js'
import { applyGravity } from '../src/lib/gravity.js'
import { applyMove } from '../src/lib/move.js'
import { mulberry32, shuffle } from '../src/lib/rng.js'
import { bestMove, solve } from '../src/lib/solver.js'

// Fem bräden med känt par. De hittades med ett sökskript och hårdkodades sedan,
// par är dessutom kontrollerat med brute force nedan.
const KNOWN = [
  { par: 1, rows: ['....', '....', '1..2', '1221'] },
  { par: 2, rows: ['....', '..1.', '..2.', '2211'] },
  { par: 3, rows: ['.....', '.....', '.2.3.', '.1.1.', '23312'] },
  { par: 4, rows: ['..1.', '..#.', '1...', '2122'] },
  { par: 5, rows: ['.....', '...3.', '...1.', '#1.23', '.2123'] },
]

function play(grid, path) {
  let g = grid
  for (const dir of path) g = applyMove(g, dir).grid
  return g
}

// Provar ALLA 2^d dragföljder för d = 1, 2, ... och returnerar kortaste d som tömmer brädet.
// Ingen visited, ingen stuck gallring: en helt oberoende kontroll av solve.
function bruteForce(grid, maxDepth) {
  for (let d = 1; d <= maxDepth; d++) {
    for (let mask = 0; mask < 2 ** d; mask++) {
      const path = Array.from({ length: d }, (_, i) => ((mask >> i) & 1 ? 'cw' : 'ccw'))
      if (noBlocksLeft(play(grid, path))) return d
    }
  }
  return null
}

// Slumpat 5×5 bräde, 3 färger à 3 block, stilla efter applyGravity.
function randomBoard(seed) {
  const rng = mulberry32(seed)
  const g = createEmpty(5)
  const cells = shuffle(
    rng,
    Array.from({ length: 25 }, (_, i) => [Math.floor(i / 5), i % 5]),
  )
  let k = 0
  for (let color = 1; color <= 3; color++) {
    for (let j = 0; j < 3; j++) {
      const [r, c] = cells[k++]
      g[r][c] = { id: `b${k}`, color }
    }
  }
  return applyGravity(g).grid
}

describe('solve', () => {
  it.each(KNOWN)('hittar kortaste lösningen, par $par', ({ par, rows }) => {
    const res = solve(fromRows(rows))
    expect(res.par).toBe(par)
    expect(res.solution).toHaveLength(par)
    expect(bruteForce(fromRows(rows), par)).toBe(par)
  })

  it('de handgjorda bräden har olika par', () => {
    const pars = KNOWN.map(({ rows }) => solve(fromRows(rows)).par)
    expect(new Set(pars).size).toBe(KNOWN.length)
    expect(pars).toEqual(expect.arrayContaining([1, 2, 3, 4]))
  })

  it.each(KNOWN)('solution tömmer brädet på exakt par drag (par $par)', ({ rows }) => {
    const start = fromRows(rows)
    const { solution, par } = solve(start)
    let g = start
    solution.forEach((dir, i) => {
      g = applyMove(g, dir).grid
      // Inte tomt för tidigt, tomt precis efter sista draget.
      expect(noBlocksLeft(g)).toBe(i === par - 1)
    })
  })

  it('stämmer med brute force på 30 slumpade 5×5 bräden (djup 6)', () => {
    let solvedCount = 0
    for (let seed = 1; seed <= 30; seed++) {
      const g = randomBoard(seed)
      const res = solve(g, 6)
      expect(res.par).toBe(bruteForce(g, 6))
      if (res.par != null) solvedCount++
    }
    // Testet ska pröva både lösbara och olösbara bräden.
    expect(solvedCount).toBeGreaterThan(0)
    expect(solvedCount).toBeLessThan(30)
  })

  it('returnerar solution: null och par: null när ingen lösning finns', () => {
    const res = solve(fromRows(['...', '...', '1.2']))
    expect(res.solution).toBeNull()
    expect(res.par).toBeNull()
    expect(res.stats.stuck).toBeGreaterThan(0)
  })

  it('respekterar maxDepth', () => {
    expect(solve(fromRows(KNOWN[4].rows), 4).solution).toBeNull()
  })

  it('ändrar inte startbrädet', () => {
    const start = fromRows(KNOWN[3].rows)
    const copy = structuredClone(start)
    solve(start)
    expect(start).toEqual(copy)
  })
})

describe('bestMove', () => {
  it('ger första draget i lösningen, eller null', () => {
    const g = fromRows(KNOWN[2].rows)
    expect(bestMove(g)).toBe(solve(g).solution[0])
    expect(bestMove(fromRows(['...', '...', '1.2']))).toBeNull()
  })
})
