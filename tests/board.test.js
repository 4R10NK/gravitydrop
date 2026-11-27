import { describe, expect, it } from 'vitest'
import {
  cloneGrid,
  countColors,
  createEmpty,
  fromRows,
  hashGrid,
  isBlock,
  isStone,
  noBlocksLeft,
} from '../src/lib/board.js'

describe('board', () => {
  it('createEmpty ger ett n×n bräde med bara null', () => {
    const g = createEmpty(3)
    expect(g).toEqual([
      [null, null, null],
      [null, null, null],
      [null, null, null],
    ])
    // Raderna får inte vara samma array.
    expect(g[0]).not.toBe(g[1])
  })

  it('fromRows delar ut id:n i läsordning, egna räknare för block och sten', () => {
    const g = fromRows(['1.#', '#23'])
    expect(g[0][0]).toEqual({ id: 'b1', color: 1 })
    expect(g[0][1]).toBeNull()
    expect(g[0][2]).toEqual({ id: 's1', stone: true })
    expect(g[1][0]).toEqual({ id: 's2', stone: true })
    expect(g[1][1]).toEqual({ id: 'b2', color: 2 })
    expect(g[1][2]).toEqual({ id: 'b3', color: 3 })
  })

  it('isBlock och isStone', () => {
    expect(isBlock({ id: 'b1', color: 1 })).toBe(true)
    expect(isBlock({ id: 's1', stone: true })).toBe(false)
    expect(isBlock(null)).toBe(false)
    expect(isStone({ id: 's1', stone: true })).toBe(true)
    expect(isStone({ id: 'b1', color: 1 })).toBe(false)
    expect(isStone(null)).toBe(false)
  })

  it('hashGrid ignorerar id', () => {
    const a = fromRows(['12', '#.'])
    const b = [
      [
        { id: 'x', color: 1 },
        { id: 'y', color: 2 },
      ],
      [{ id: 'z', stone: true }, null],
    ]
    expect(hashGrid(a)).toBe('12/#.')
    expect(hashGrid(b)).toBe(hashGrid(a))
  })

  it('countColors och noBlocksLeft', () => {
    expect(countColors(fromRows(['11#', '.23', '222']))).toEqual({ 1: 2, 2: 4, 3: 1 })
    expect(noBlocksLeft(fromRows(['..', '#.']))).toBe(true)
    expect(noBlocksLeft(fromRows(['..', '#1']))).toBe(false)
  })

  it('cloneGrid ger nya rader men samma celler', () => {
    const g = fromRows(['1.', '.2'])
    const copy = cloneGrid(g)
    expect(copy).toEqual(g)
    expect(copy[0]).not.toBe(g[0])
    expect(copy[0][0]).toBe(g[0][0])
  })
})
