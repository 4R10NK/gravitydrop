// Seedad slump (spec 5.9). Samma seed ger alltid samma sekvens.
export function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Heltal från 0 till n - 1.
export function randInt(rng, n) {
  return Math.floor(rng() * n)
}

// Fisher Yates. Returnerar en ny array, originalet rörs inte.
export function shuffle(rng, array) {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = randInt(rng, i + 1)
    const tmp = result[i]
    result[i] = result[j]
    result[j] = tmp
  }
  return result
}
