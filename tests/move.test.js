import { describe, expect, it } from 'vitest'
import { fromRows, hashGrid } from '../src/lib/board.js'
import { applyMove, isStuck } from '../src/lib/move.js'
import { rotateCCW } from '../src/lib/rotate.js'

// Gör det lätt att rita läget EFTER en cw vridning: vi vrider tillbaka åt andra hållet
// först, så att applyMove(start, 'cw') vrider fram exakt det ritade brädet.
const beforeCW = (rows) => rotateCCW(fromRows(rows))

describe('isStuck', () => {
  it('är sann när en färg har 1 eller 2 block kvar', () => {
    expect(isStuck(fromRows(['...', '...', '1..']))).toBe(true)
    expect(isStuck(fromRows(['...', '2..', '122']))).toBe(true)
  })

  it('är falsk när alla färger har 0 eller minst 3 block', () => {
    expect(isStuck(fromRows(['...', '...', '111']))).toBe(false)
    expect(isStuck(fromRows(['.#.', '...', '...']))).toBe(false)
  })
})

describe('applyMove', () => {
  it('kedja: en clear som ger en andra clear ger chain 2', () => {
    // Efter vridningen:      Ettorna försvinner,     Tvåorna försvinner.
    // . . . . .              tvåan faller ner:
    // . . . . .
    // . . 2 . .
    // . . 1 . .
    // 2 2 1 1 1              2 2 2 . .
    const start = beforeCW(['.....', '.....', '..2..', '..1..', '22111'])
    const res = applyMove(start, 'cw')
    expect(res.steps.map((s) => s.type)).toEqual(['rotate', 'clear', 'fall', 'clear'])
    expect(res.steps[1].chain).toBe(1)
    expect(res.steps[3].chain).toBe(2)
    expect(res.chains).toBe(2)
    expect(res.won).toBe(true)
    expect(res.stuck).toBe(false)
  })

  it('en vridning som tömmer brädet ger won: true', () => {
    // 1 . .            1 1 1
    // 1 . .   cw  ->   . . .   faller ner och försvinner
    // 1 . .            . . .
    const res = applyMove(fromRows(['1..', '1..', '1..']), 'cw')
    expect(res.won).toBe(true)
    expect(res.chains).toBe(1)
    expect(res.steps.map((s) => s.type)).toEqual(['rotate', 'fall', 'clear'])
  })

  it('steps har rotate först och fall bara när något flyttar sig', () => {
    const res = applyMove(fromRows(['.1.', '.2.', '.3.']), 'cw')
    // Efter cw ligger kolumnen som en rad i mitten och faller ner.
    expect(res.steps[0]).toEqual({ type: 'rotate', dir: 'cw' })
    expect(res.steps[1].type).toBe('fall')
    expect(hashGrid(res.grid)).toBe('.../.../321')
    expect(res.chains).toBe(0)
    expect(res.won).toBe(false)
  })

  it('id:n följer med genom vridning och fall', () => {
    const start = fromRows(['1..', '...', '...'])
    const res = applyMove(start, 'ccw')
    // 1:an hamnar i (2,0) efter ccw och ligger redan på botten.
    expect(res.grid[2][0]).toBe(start[0][0])
  })

  it('stuck när en färg får 1 eller 2 block kvar', () => {
    // Efter vridningen:  . . .    Ettorna försvinner och tvåorna faller ner.
    //                    2 2 .    Bara två tvåor kvar, de kan aldrig bli en grupp.
    //                    1 1 1
    const start = beforeCW(['...', '22.', '111'])
    const res = applyMove(start, 'cw')
    expect(res.won).toBe(false)
    expect(res.stuck).toBe(true)
  })

  it('ändrar aldrig brädet som skickas in', () => {
    const start = beforeCW(['.....', '.....', '..2..', '..1..', '22111'])
    const copy = structuredClone(start)
    applyMove(start, 'cw')
    applyMove(start, 'ccw')
    expect(start).toEqual(copy)
  })

  it('kastar vid okänd riktning', () => {
    expect(() => applyMove(fromRows(['1']), 'up')).toThrow()
  })
})
