import { createEmpty } from './board.js'
import { difficulty } from './difficulty.js'
import { GEN_MAX_ATTEMPTS, MIN_GROUP } from './gameConstants.js'
import { applyGravity } from './gravity.js'
import { findGroups } from './groups.js'
import { randInt, shuffle } from './rng.js'
import { solve } from './solver.js'

// [min, max] för antal block per färg. blocksPerColor är ett tal eller [min, max].
function blockRange(blocksPerColor) {
  return Array.isArray(blocksPerColor) ? blocksPerColor : [blocksPerColor, blocksPerColor]
}

function validate({ n, colors, blocksPerColor, stones, parRange }) {
  const [min, max] = blockRange(blocksPerColor)
  if (!Number.isInteger(min) || !Number.isInteger(max) || min > max) {
    throw new Error(`generateLevel: ogiltigt blocksPerColor ${JSON.stringify(blocksPerColor)}`)
  }
  if (min < MIN_GROUP) {
    throw new Error(`generateLevel: blocksPerColor måste vara minst ${MIN_GROUP}`)
  }
  if (stones > n * (n - 1)) throw new Error('generateLevel: för många stenar')
  if (stones + colors * max > n * n) throw new Error('generateLevel: för många block')
  if (!parRange || parRange.min > parRange.max) throw new Error('generateLevel: ogiltigt parRange')
}

// Nivågenerering (spec 5.7). All slump kommer från rng, så samma seed ger samma nivå.
export function generateLevel({ n, colors, blocksPerColor, stones, parRange, rng }) {
  validate({ n, colors, blocksPerColor, stones, parRange })
  const [minBlocks, maxBlocks] = blockRange(blocksPerColor)

  for (let attempt = 0; attempt < GEN_MAX_ATTEMPTS; attempt++) {
    const g = createEmpty(n)

    // Stenar: på slumpade rutor, aldrig i översta raden.
    const stoneCells = []
    for (let r = 1; r < n; r++) for (let c = 0; c < n; c++) stoneCells.push([r, c])
    shuffle(rng, stoneCells)
      .slice(0, stones)
      .forEach(([r, c], i) => {
        g[r][c] = { id: `s${i + 1}`, stone: true }
      })

    // Block: varje färg på slumpade tomma rutor.
    const empty = []
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) if (g[r][c] === null) empty.push([r, c])
    }
    const freeCells = shuffle(rng, empty)
    let next = 0
    for (let color = 1; color <= colors; color++) {
      const count = minBlocks + randInt(rng, maxBlocks - minBlocks + 1)
      for (let k = 0; k < count; k++) {
        const [r, c] = freeCells[next++]
        g[r][c] = { id: `b${next}`, color }
      }
    }

    // Gör brädet stilla. Startbrädet får inte ha grupper.
    const { grid } = applyGravity(g)
    if (findGroups(grid).length > 0) continue

    const res = solve(grid, parRange.max)
    if (!res.solution || res.par < parRange.min) continue

    return {
      n,
      grid,
      par: res.par,
      solution: res.solution,
      difficulty: difficulty({ par: res.par, stats: res.stats, n, colors, stones }),
      colors,
      stones,
    }
  }

  const params = { n, colors, blocksPerColor, stones, parRange }
  throw new Error(
    `generateLevel: hittade ingen nivå på ${GEN_MAX_ATTEMPTS} försök med ${JSON.stringify(params)}`,
  )
}
