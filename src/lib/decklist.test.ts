import { describe, expect, it } from 'vitest'
import { cleanCardName, parseDecklist } from './decklist'

describe('cleanCardName', () => {
  it.each([
    ['Lightning Bolt (M10) 146', 'Lightning Bolt'],
    ['Lightning Bolt [M10]', 'Lightning Bolt'],
    ['Lightning Bolt (2X2) 117 *F*', 'Lightning Bolt'],
    ['Fire // Ice', 'Fire // Ice'],
    ['  Goblin   Guide ', 'Goblin Guide'],
  ])('%s → %s', (input, expected) => {
    expect(cleanCardName(input)).toBe(expected)
  })
})

describe('parseDecklist', () => {
  it('parses quantities in several formats', () => {
    expect(parseDecklist('4 Lightning Bolt\n2x Shock\nOpt')).toEqual([
      { name: 'Lightning Bolt', quantity: 4, section: 'main' },
      { name: 'Shock', quantity: 2, section: 'main' },
      { name: 'Opt', quantity: 1, section: 'main' },
    ])
  })

  it('handles section headers and SB: prefixes', () => {
    const entries = parseDecklist(
      'Commander\n1 Krenko, Mob Boss\nDeck\n10 Mountain\nSideboard:\n2 Duress\nSB: 1 Abrade',
    )
    expect(entries.map((e) => [e.name, e.section])).toEqual([
      ['Krenko, Mob Boss', 'commander'],
      ['Mountain', 'main'],
      ['Duress', 'sideboard'],
      ['Abrade', 'sideboard'],
    ])
  })

  it('treats a blank line after the main deck as the Arena sideboard separator', () => {
    const entries = parseDecklist('4 Shock\n20 Mountain\n\n3 Duress')
    expect(entries.at(-1)).toEqual({ name: 'Duress', quantity: 3, section: 'sideboard' })
  })

  it('ignores leading blank lines and comments', () => {
    const entries = parseDecklist('\n\n// Burn\n# v2\n4 Shock')
    expect(entries).toEqual([{ name: 'Shock', quantity: 4, section: 'main' }])
  })

  it('merges duplicate lines case-insensitively', () => {
    expect(parseDecklist('2 Shock\n2 shock')).toEqual([
      { name: 'Shock', quantity: 4, section: 'main' },
    ])
  })
})
