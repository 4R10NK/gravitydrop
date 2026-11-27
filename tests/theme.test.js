// Fas 0: kontrollerar att färgtemat i tailwind.config.js stämmer med designbesluten i CLAUDE.md.
// Spelkärnans tester (vridning, gravitation, grupper, lösare, generator) kommer i fas 1.
import { describe, expect, it } from 'vitest'
import config from '../tailwind.config.js'

describe('färgtema', () => {
  const { colors, borderRadius, boxShadow, spacing } = config.theme.extend

  it('har alla tokens med rätt värden', () => {
    expect(colors).toEqual({
      bg: '#F4EFE6',
      board: '#E6DDCF',
      slot: '#DCD1C0',
      terracotta: '#D9734E',
      sage: '#7FA77A',
      ocean: '#4E7FA8',
      mustard: '#E0B44C',
      plum: '#8C5A8C',
      stone: '#6E6A64',
      text: '#2E2A25',
      muted: '#8A8276',
    })
  })

  it('blocken har 10 px hörn, 4 px mellanrum och skugga nedåt', () => {
    expect(borderRadius.block).toBe('10px')
    expect(spacing.gap).toBe('4px')
    expect(boxShadow.block).toBe('0 3px 0 rgba(0, 0, 0, 0.15)')
  })
})
