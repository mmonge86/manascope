import { describe, expect, it } from 'vitest'
import {
  canBeCommander,
  checkCommander,
  copyLimit,
  inferCommander,
  type CommanderRule,
} from './commander'
import type { ScryfallCard } from './scryfall'
import type { ResolvedEntry } from './stats'

const card = (overrides: Partial<ScryfallCard>): ScryfallCard => ({
  id: overrides.name ?? 'x',
  name: 'x',
  cmc: 0,
  type_line: '',
  color_identity: [],
  scryfall_uri: '',
  legalities: { commander: 'legal' },
  ...overrides,
})

const krenko = card({
  name: 'Krenko, Mob Boss',
  type_line: 'Legendary Creature — Goblin Warrior',
  color_identity: ['R'],
})
const thrasios = card({
  name: 'Thrasios, Triton Hero',
  type_line: 'Legendary Creature — Merfolk Wizard',
  color_identity: ['G', 'U'],
})
const mountain = card({ name: 'Mountain', type_line: 'Basic Land — Mountain' })
const guide = card({
  name: 'Goblin Guide',
  type_line: 'Creature — Goblin Scout',
  color_identity: ['R'],
})
const helix = card({ name: 'Lightning Helix', type_line: 'Instant', color_identity: ['R', 'W'] })
const rats = card({
  name: 'Relentless Rats',
  type_line: 'Creature — Rat',
  oracle_text: 'A deck can have any number of cards named Relentless Rats.',
})
const dwarves = card({
  name: 'Seven Dwarves',
  type_line: 'Creature — Dwarf',
  oracle_text: 'A deck can have up to seven cards named Seven Dwarves.',
})
const hullbreacher = card({
  name: 'Hullbreacher',
  type_line: 'Creature — Merfolk',
  color_identity: ['U'],
  legalities: { commander: 'banned' },
})
const teferi = card({
  name: 'Teferi, Temporal Archmage',
  type_line: 'Legendary Planeswalker — Teferi',
  oracle_text: 'Teferi, Temporal Archmage can be your commander.',
})
const background = card({
  name: 'Raised by Giants',
  type_line: 'Legendary Enchantment — Background',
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

/** Krenko plus 99 cards: 60 Mountains and 39 distinct red singletons. */
const legalDeck = () => [
  entry(krenko, 1, 'commander'),
  entry(mountain, 60),
  ...Array.from({ length: 39 }, (_, i) =>
    entry(card({ name: `Goblin ${i}`, color_identity: ['R'] }), 1),
  ),
]

const rule = (entries: ResolvedEntry[], name: CommanderRule) =>
  checkCommander(entries)!.checks.find((c) => c.rule === name)!

describe('copyLimit', () => {
  it('allows any number of basics and cards that say so', () => {
    expect(copyLimit(mountain)).toBe(Infinity)
    expect(copyLimit(rats)).toBe(Infinity)
    expect(copyLimit(dwarves)).toBe(7)
    expect(copyLimit(guide)).toBe(1)
  })
})

describe('canBeCommander', () => {
  it('accepts legendary creatures, backgrounds and cards that say so', () => {
    expect(canBeCommander(krenko)).toBe(true)
    expect(canBeCommander(background)).toBe(true)
    expect(canBeCommander(teferi)).toBe(true)
    expect(canBeCommander(guide)).toBe(false)
  })
})

describe('checkCommander', () => {
  it('returns null without a commander', () => {
    expect(checkCommander([entry(guide, 4)])).toBeNull()
  })

  it('passes a legal 100-card deck', () => {
    const report = checkCommander(legalDeck())!
    expect(report.deckSize).toBe(100)
    expect(report.identity).toEqual(['R'])
    expect(report.checks.every((c) => c.passed)).toBe(true)
  })

  it('flags the deck size', () => {
    expect(rule(legalDeck().slice(0, -1), 'size').passed).toBe(false)
  })

  it('flags extra copies, counting the commander section too', () => {
    const deck = [...legalDeck(), entry(guide, 2), entry(krenko, 1)]
    expect(rule(deck, 'singleton').offenders).toEqual([
      { name: 'Krenko, Mob Boss', quantity: 2 },
      { name: 'Goblin Guide', quantity: 2 },
    ])
  })

  it('flags cards outside the color identity, with the colors that are outside', () => {
    expect(rule([...legalDeck(), entry(helix, 1)], 'identity').offenders).toEqual([
      { name: 'Lightning Helix', outside: ['W'] },
    ])
  })

  it('combines two commanders into one identity in WUBRG order', () => {
    const report = checkCommander([entry(krenko, 1, 'commander'), entry(thrasios, 1, 'commander')])!
    expect(report.identity).toEqual(['U', 'R', 'G'])
  })

  it('flags banned cards and commanders that cannot lead', () => {
    const deck = [entry(guide, 1, 'commander'), entry(hullbreacher, 1)]
    expect(rule(deck, 'legality').offenders).toEqual([{ name: 'Hullbreacher', status: 'banned' }])
    expect(rule(deck, 'commanders').offenders).toEqual([{ name: 'Goblin Guide' }])
  })

  it('ignores the sideboard', () => {
    expect(rule([...legalDeck(), entry(helix, 3, 'sideboard')], 'identity').passed).toBe(true)
  })
})

describe('inferCommander', () => {
  it('takes a lone legendary sideboard card next to 99 cards as the commander (MTGO)', () => {
    const deck = legalDeck().map((e) =>
      e.section === 'commander' ? { ...e, section: 'sideboard' as const } : e,
    )
    expect(inferCommander(deck).find((e) => e.card === krenko)?.section).toBe('commander')
  })

  it('leaves a normal sideboard alone', () => {
    const deck = [entry(guide, 4), entry(krenko, 1, 'sideboard')]
    expect(inferCommander(deck)).toBe(deck)
  })
})
