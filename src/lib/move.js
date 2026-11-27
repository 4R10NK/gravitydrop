import { cloneGrid, countColors, noBlocksLeft } from './board.js'
import { MIN_GROUP } from './gameConstants.js'
import { applyGravity } from './gravity.js'
import { findGroups } from './groups.js'
import { rotateCCW, rotateCW } from './rotate.js'

// Låst läge: någon färg har kvar fler än 0 men färre än MIN_GROUP block.
// Färger byts aldrig, så de blocken kan aldrig försvinna.
export function isStuck(grid) {
  return Object.values(countColors(grid)).some((count) => count > 0 && count < MIN_GROUP)
}

// Ett helt drag (spec 5.5): vrid, låt falla, rensa grupper och låt falla igen tills inget händer.
// steps är i ordning för animationen. fall steg utan moves tas inte med.
// Brädet som skickas in ändras aldrig.
export function applyMove(grid, dir) {
  if (dir !== 'cw' && dir !== 'ccw') throw new Error(`applyMove: okänd riktning "${dir}"`)
  let g = dir === 'cw' ? rotateCW(grid) : rotateCCW(grid)
  const steps = [{ type: 'rotate', dir }]

  const fall = () => {
    const res = applyGravity(g)
    g = res.grid
    if (res.moves.length > 0) steps.push({ type: 'fall', moves: res.moves })
  }

  fall()
  let chain = 0
  for (;;) {
    const groups = findGroups(g)
    if (groups.length === 0) break
    chain++
    g = cloneGrid(g)
    for (const group of groups) {
      for (const { r, c } of group) g[r][c] = null
    }
    steps.push({ type: 'clear', groups, chain })
    fall()
  }

  const won = noBlocksLeft(g)
  return { grid: g, steps, won, stuck: !won && isStuck(g), chains: chain }
}
