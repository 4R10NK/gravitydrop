import { describe, expect, it } from 'vitest'
import { fromRows, hashGrid } from '../src/lib/board.js'
import { rotateCCW, rotateCW } from '../src/lib/rotate.js'

const board = () => fromRows(['12.3.', '.#..1', '2..3.', '..#..', '13221'])

describe('rotate', () => {
  it('rotateCW fyra gånger ger tillbaka samma bräde', () => {
    const g = board()
    expect(rotateCW(rotateCW(rotateCW(rotateCW(g))))).toEqual(g)
  })

  it('rotateCW följt av rotateCCW ger tillbaka samma bräde', () => {
    const g = board()
    expect(rotateCCW(rotateCW(g))).toEqual(g)
    expect(rotateCW(rotateCCW(g))).toEqual(g)
  })

  it('asymmetriskt 3×3 vridet cw blir som uträknat för hand, id:n följer med', () => {
    // 1 2 .        . 3 1
    // 3 . .   cw   . . 2
    // . . #   ->   # . .
    const g = fromRows(['12.', '3..', '..#'])
    const out = rotateCW(g)
    expect(hashGrid(out)).toBe('.31/..2/#..')
    expect(out[0][1].id).toBe('b3')
    expect(out[0][2].id).toBe('b1')
    expect(out[1][2].id).toBe('b2')
    expect(out[2][0].id).toBe('s1')
  })

  it('rotateCCW på samma 3×3 vrider åt andra hållet', () => {
    const g = fromRows(['12.', '3..', '..#'])
    expect(hashGrid(rotateCCW(g))).toBe('..#/2../13.')
  })

  it('ändrar inte brädet som skickas in', () => {
    const g = board()
    const before = structuredClone(g)
    rotateCW(g)
    rotateCCW(g)
    expect(g).toEqual(before)
  })
})
