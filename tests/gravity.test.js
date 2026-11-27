import { describe, expect, it } from 'vitest'
import { fromRows, hashGrid } from '../src/lib/board.js'
import { applyGravity } from '../src/lib/gravity.js'

describe('applyGravity', () => {
  it('block faller till botten', () => {
    const { grid, moves } = applyGravity(fromRows(['1..', '...', '.2.']))
    expect(hashGrid(grid)).toBe('.../.../12.')
    expect(moves).toEqual([{ id: 'b1', c: 0, from: 0, to: 2 }])
  })

  it('block landar på stenar, block under en sten faller, stenar flyttar sig aldrig', () => {
    // Kolumn 1: 2 ligger på stenen, 3 under stenen faller till botten.
    const start = fromRows(['12..', '.#..', '.3..', '....'])
    const { grid, moves } = applyGravity(start)
    expect(hashGrid(grid)).toBe('.2../.#../..../13..')
    expect(grid[1][1]).toBe(start[1][1]) // samma sten på samma plats
    expect(moves).toEqual([
      { id: 'b1', c: 0, from: 0, to: 3 },
      { id: 'b3', c: 1, from: 2, to: 3 },
    ])
  })

  it('staplar behåller sin ordning', () => {
    const { grid } = applyGravity(fromRows(['1.', '2.', '..', '..'].map((r) => r + '..')))
    expect(hashGrid(grid)).toBe('..../..../1.../2...')
  })

  it('stilla bräde ger inga moves', () => {
    const { moves } = applyGravity(fromRows(['...', '.1.', '#2.']))
    expect(moves).toEqual([])
  })

  it('brädet som skickas in är oförändrat', () => {
    const start = fromRows(['12..', '.#..', '.3..', '....'])
    const copy = structuredClone(start)
    applyGravity(start)
    expect(start).toEqual(copy)
  })
})
