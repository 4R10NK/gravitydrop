// Alla konstanter för spellogiken på ett ställe.

// Minsta gruppstorlek som försvinner. Alltid 3, i alla kapitel.
export const MIN_GROUP = 3

// Lösaren (spec 5.6): hur djupt BFS får leta innan den ger upp.
export const SOLVER_MAX_DEPTH = 14

// Generatorn (spec 5.7): hur många slumpade bräden den provar innan den ger upp.
export const GEN_MAX_ATTEMPTS = 500

// Svårighetsmått (spec 5.8). Vikterna är en GISSNING och justeras efter speltest i fas 5.
export const PAR_WEIGHT = 1.0
export const STUCK_RATIO_WEIGHT = 6
export const EXTRA_COLOR_WEIGHT = 1.5
export const STONE_WEIGHT = 0.3
export const SIZE_WEIGHT = 1.0
// Utgångsläget i formeln: färger och brädstorlek utöver dessa ger extra svårighet.
export const BASE_COLORS = 3
export const BASE_SIZE = 5
