import { cloneGrid, isBlock, isStone } from './board.js'

// Gravitation mot r = n - 1 (spec 5.3). Stenar flyttar sig aldrig, block landar på dem.
// Arbetar på en kopia. Returnerar { grid, moves }, där moves = [{ id, c, from, to }]
// bara för block som faktiskt flyttade sig (används till animationen).
export function applyGravity(grid) {
  const g = cloneGrid(grid)
  const n = g.length
  const moves = []
  for (let c = 0; c < n; c++) {
    let floor = n - 1 // lägsta lediga raden i nuvarande del av kolumnen
    for (let r = n - 1; r >= 0; r--) {
      const cell = g[r][c]
      if (isStone(cell)) {
        floor = r - 1
        continue
      }
      if (isBlock(cell)) {
        if (r !== floor) {
          g[floor][c] = cell
          g[r][c] = null
          moves.push({ id: cell.id, c, from: r, to: floor })
        }
        floor--
      }
    }
  }
  return { grid: g, moves }
}
