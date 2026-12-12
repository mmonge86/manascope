import { describe, expect, it } from 'vitest'
import type { ScryfallCard } from './scryfall'
import { computeStats, countPips, primaryType, type ResolvedEntry } from './stats'

const card = (overrides: Partial<ScryfallCard>): ScryfallCard => ({
  id: overrides.name ?? 'x',
  name: 'x',
  cmc: 0,
  type_line: '',
  color_identity: [],
  scryfall_uri: '',
  ...overrides,
})

const bolt = card({ name: 'Lightning Bolt', cmc: 1, mana_cost: '{R}', type_line: 'Instant' })
const guide = card({
  name: 'Goblin Guide',
  cmc: 1,
  mana_cost: '{R}',
  type_line: 'Creature — Goblin Scout',
})
const helix = card({ name: 'Lightning Helix', cmc: 2, mana_cost: '{R}{W}', type_line: 'Instant' })
const mountain = card({
  name: 'Mountain',
  type_line: 'Basic Land — Mountain',
  produced_mana: ['R'],
})
const foundry = card({
  name: 'Sacred Foundry',
  type_line: 'Land — Mountain Plains',
  produced_mana: ['R', 'W'],
})
const emrakul = card({
  name: 'Emrakul',
  cmc: 15,
  mana_cost: '{15}',
  type_line: 'Legendary Creature — Eldrazi',
})

const entry = (
  c: ScryfallCard,
  quantity: number,
  section: ResolvedEntry['section'] = 'main',
): ResolvedEntry => ({
  name: c.name,
  quantity,
  section,
  card: c,
})

describe('countPips', () => {
  it('counts colored and hybrid pips', () => {
    expect(countPips('{2}{R}{R}')).toMatchObject({ R: 2, W: 0 })
    expect(countPips('{R/W}{G/P}')).toMatchObject({ R: 1, W: 1, G: 1 })
  })
})

describe('primaryType', () => {
  it('prioritizes Land and Creature', () => {
    expect(primaryType(card({ type_line: 'Artifact Creature — Golem' }))).toBe('Creature')
    expect(primaryType(card({ type_line: 'Artifact Land' }))).toBe('Land')
    expect(primaryType(card({ type_line: 'Sorcery // Land' }))).toBe('Sorcery')
    expect(primaryType(card({ type_line: 'Kindred Instant — Goblin' }))).toBe('Instant')
  })
})

describe('computeStats', () => {
  const stats = computeStats([
    entry(bolt, 4),
    entry(guide, 4),
    entry(helix, 2),
    entry(emrakul, 1),
    entry(mountain, 8),
    entry(foundry, 2),
    entry(bolt, 3, 'sideboard'),
    entry(
      card({
        name: 'Krenko',
        cmc: 3,
        mana_cost: '{2}{R}',
        type_line: 'Legendary Creature — Goblin',
      }),
      1,
      'commander',
    ),
  ])

  it('counts only the library: no sideboard, no commander', () => {
    expect(stats.totalCards).toBe(21)
    expect(stats.lands).toBe(10)
    expect(stats.nonLands).toBe(11)
  })

  it('builds the mana curve with a 7+ bucket', () => {
    expect(stats.curve[1]).toEqual({ mv: '1', creatures: 4, other: 4 })
    expect(stats.curve[2]).toEqual({ mv: '2', creatures: 0, other: 2 })
    expect(stats.curve[7]).toEqual({ mv: '7+', creatures: 1, other: 0 })
  })

  it('averages mana value over non-land cards', () => {
    expect(stats.averageMv).toBeCloseTo((4 + 4 + 4 + 15) / 11)
  })

  it('compares colored pips with land sources', () => {
    expect(stats.colors).toEqual([
      { color: 'W', pips: 2, sources: 2 },
      { color: 'R', pips: 10, sources: 10 },
    ])
  })

  it('counts only sources inside the commander identity when given one', () => {
    const tower = card({
      name: 'Command Tower',
      type_line: 'Land',
      produced_mana: ['W', 'U', 'B', 'R', 'G'],
    })
    const commanderStats = computeStats(
      [entry(bolt, 1), entry(tower, 1), entry(mountain, 1)],
      ['R'],
    )
    expect(commanderStats.colors).toEqual([{ color: 'R', pips: 1, sources: 2 }])
  })
})
