import { hashGrid, noBlocksLeft } from './board.js'
import { SOLVER_MAX_DEPTH } from './gameConstants.js'
import { applyMove } from './move.js'

const DIRS = ['ccw', 'cw']

// BFS lösare (spec 5.6). Provar alla lägen efter 1 drag, sedan alla efter 2 drag osv.
// Den första lösningen som hittas är därför alltid en av de kortaste.
// Returnerar { solution, par, stats } eller { solution: null, par: null, stats }.
export function solve(start, maxDepth = SOLVER_MAX_DEPTH) {
  const stats = { explored: 0, stuck: 0 }
  if (noBlocksLeft(start)) return { solution: [], par: 0, stats }

  const queue = [{ grid: start, path: [] }]
  const visited = new Set([hashGrid(start)]) // startbrädet räknas som besökt
  // head pekar på nästa i kön. Snabbare än queue.shift(), som flyttar alla element varje gång.
  for (let head = 0; head < queue.length; head++) {
    const { grid, path } = queue[head]
    if (path.length >= maxDepth) continue
    for (const dir of DIRS) {
      const res = applyMove(grid, dir)
      stats.explored++
      const nextPath = [...path, dir]
      if (res.won) return { solution: nextPath, par: nextPath.length, stats }
      if (res.stuck) {
        stats.stuck++
        continue
      }
      const h = hashGrid(res.grid)
      if (visited.has(h)) continue
      visited.add(h)
      queue.push({ grid: res.grid, path: nextPath })
    }
  }
  return { solution: null, par: null, stats }
}

// Första draget i en kortaste lösning, eller null. Används för Hint (fas 3c).
export function bestMove(grid, maxDepth = SOLVER_MAX_DEPTH) {
  const { solution } = solve(grid, maxDepth)
  return solution && solution.length > 0 ? solution[0] : null
}
