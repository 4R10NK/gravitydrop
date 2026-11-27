import {
  BASE_COLORS,
  BASE_SIZE,
  EXTRA_COLOR_WEIGHT,
  PAR_WEIGHT,
  SIZE_WEIGHT,
  STONE_WEIGHT,
  STUCK_RATIO_WEIGHT,
} from './gameConstants.js'

// Svårighetsmått (spec 5.8). stones är antalet stenar, stats kommer från solve().
export function difficulty({ par, stats, n, colors, stones }) {
  const stuckRatio = stats.explored > 0 ? stats.stuck / stats.explored : 0
  return (
    par * PAR_WEIGHT +
    stuckRatio * STUCK_RATIO_WEIGHT +
    (colors - BASE_COLORS) * EXTRA_COLOR_WEIGHT +
    stones * STONE_WEIGHT +
    (n - BASE_SIZE) * SIZE_WEIGHT
  )
}
