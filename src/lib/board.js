// Små hjälpare för brädet. cell = null | { id, color } | { id, stone: true }
// grid[r][c], r = 0 är översta raden.

export function createEmpty(n) {
  return Array.from({ length: n }, () => Array(n).fill(null))
}

// Ny yttre och inre array. Cellobjekten delas, de ändras aldrig.
export function cloneGrid(grid) {
  return grid.map((row) => row.slice())
}

export function isBlock(cell) {
  return cell != null && !cell.stone
}

export function isStone(cell) {
  return cell != null && cell.stone === true
}

// { färg: antal block }, bara färger som finns på brädet.
export function countColors(grid) {
  const counts = {}
  for (const row of grid) {
    for (const cell of row) {
      if (isBlock(cell)) counts[cell.color] = (counts[cell.color] ?? 0) + 1
    }
  }
  return counts
}

export function noBlocksLeft(grid) {
  return grid.every((row) => row.every((cell) => !isBlock(cell)))
}

function cellChar(cell) {
  if (cell == null) return '.'
  if (cell.stone) return '#'
  return String(cell.color)
}

// Läget som sträng utan id: "." tom, "#" sten, siffra färg, "/" mellan raderna.
// Två bräden med samma färger på samma platser ger samma hash.
export function hashGrid(grid) {
  return grid.map((row) => row.map(cellChar).join('')).join('/')
}

// Bygger ett bräde från strängar, t.ex. ["..1", ".#2", "112"].
// Id:n delas ut i läsordning: block b1, b2..., stenar s1, s2... (egna räknare).
export function fromRows(rows) {
  let blockId = 0
  let stoneId = 0
  return rows.map((line) =>
    [...line].map((ch) => {
      if (ch === '.') return null
      if (ch === '#') return { id: `s${++stoneId}`, stone: true }
      const color = Number(ch)
      if (!Number.isInteger(color) || color < 1 || color > 5) {
        throw new Error(`fromRows: okänt tecken "${ch}"`)
      }
      return { id: `b${++blockId}`, color }
    }),
  )
}
