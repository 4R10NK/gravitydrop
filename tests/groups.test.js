import { describe, expect, it } from 'vitest'
import { fromRows } from '../src/lib/board.js'
import { findGroups } from '../src/lib/groups.js'

describe('findGroups', () => {
  it('3 i rad hittas', () => {
    const groups = findGroups(fromRows(['...', '...', '111']))
    expect(groups).toEqual([
      [
        { r: 2, c: 0, id: 'b1' },
        { r: 2, c: 1, id: 'b2' },
        { r: 2, c: 2, id: 'b3' },
      ],
    ])
  })

  it('2 i rad hittas inte', () => {
    expect(findGroups(fromRows(['...', '...', '11.']))).toEqual([])
  })

  it('diagonalt räknas inte', () => {
    expect(findGroups(fromRows(['1..', '.1.', '..1']))).toEqual([])
  })

  it('L form med 3 räknas', () => {
    const groups = findGroups(fromRows(['...', '1..', '11.']))
    expect(groups).toHaveLength(1)
    expect(groups[0].map(({ r, c }) => [r, c])).toEqual([
      [1, 0],
      [2, 0],
      [2, 1],
    ])
  })

  it('stenar delar en rad', () => {
    expect(findGroups(fromRows(['....', '....', '11#1']))).toEqual([])
  })

  it('två separata grupper i samma färg blir två grupper, i läsordning', () => {
    const groups = findGroups(fromRows(['1....', '1....', '1.111', '.....', '.....']))
    expect(groups).toHaveLength(2)
    expect(groups[0][0]).toMatchObject({ r: 0, c: 0 })
    expect(groups[1][0]).toMatchObject({ r: 2, c: 2 })
  })

  it('en grupp på 5 räknas som en', () => {
    const groups = findGroups(fromRows(['.2...', '.222.', '..2..', '.....', '.....']))
    expect(groups).toHaveLength(1)
    expect(groups[0]).toHaveLength(5)
  })

  it('flera färger ger var sin grupp', () => {
    const groups = findGroups(fromRows(['...', '222', '111']))
    expect(groups.map((g) => g.length)).toEqual([3, 3])
  })
})
