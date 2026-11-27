import { isBlock } from './board.js'
import { MIN_GROUP } from './gameConstants.js'

const NEIGHBORS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
]

// Hittar alla grupper med minst minSize block i samma färg, bara ortogonalt (spec 5.4).
// Stenar och tomma rutor är väggar. Grupperna kommer i läsordning efter sin första cell,
// och cellerna i varje grupp är sorterade i läsordning, så resultatet blir alltid detsamma.
export function findGroups(grid, minSize = MIN_GROUP) {
  const n = grid.length
  const seen = Array.from({ length: n }, () => Array(n).fill(false))
  const groups = []
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const start = grid[r][c]
      if (!isBlock(start) || seen[r][c]) continue
      // Flood fill med BFS från (r, c).
      const group = []
      const queue = [[r, c]]
      seen[r][c] = true
      for (let head = 0; head < queue.length; head++) {
        const [qr, qc] = queue[head]
        group.push({ r: qr, c: qc, id: grid[qr][qc].id })
        for (const [dr, dc] of NEIGHBORS) {
          const nr = qr + dr
          const nc = qc + dc
          if (nr < 0 || nr >= n || nc < 0 || nc >= n || seen[nr][nc]) continue
          const cell = grid[nr][nc]
          if (isBlock(cell) && cell.color === start.color) {
            seen[nr][nc] = true
            queue.push([nr, nc])
          }
        }
      }
      if (group.length >= minSize) {
        group.sort((a, b) => a.r - b.r || a.c - b.c)
        groups.push(group)
      }
    }
  }
  return groups
}
