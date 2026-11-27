// Vridning av ett kvadratiskt bräde (spec 5.2). Stenar vrids med brädet.
// Returnerar alltid ett nytt bräde, cellobjekten (och därmed id:n) följer med.

export function rotateCW(grid) {
  const n = grid.length
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => grid[n - 1 - c][r]),
  )
}

export function rotateCCW(grid) {
  const n = grid.length
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => grid[c][n - 1 - r]),
  )
}
