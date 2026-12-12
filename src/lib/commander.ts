import type { ScryfallCard } from './scryfall'
import { COLORS, frontTypeLine, type Color, type ResolvedEntry } from './stats'

/** A Commander deck has exactly 100 cards, counting its commander or commanders. */
export const COMMANDER_DECK_SIZE = 100
/** One commander, or two (Partner, Friends forever, Choose a Background, Doctor's companion…). */
export const MAX_COMMANDERS = 2

const NUMBER_WORDS: Record<string, number> = {
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
}

/** Rules text of every face. */
export const oracleText = (card: ScryfallCard) =>
  [card.oracle_text, ...(card.card_faces ?? []).map((f) => f.oracle_text)]
    .filter(Boolean)
    .join('\n')

const isBasicLand = (card: ScryfallCard) => /\bBasic\b.*\bLand\b/.test(frontTypeLine(card))

/**
 * How many copies of a card a singleton deck may hold: one, except basic lands and cards
 * that say otherwise ("any number of cards named Relentless Rats", "up to seven…").
 */
export function copyLimit(card: ScryfallCard): number {
  if (isBasicLand(card)) return Infinity
  const text = oracleText(card)
  if (/A deck can have any number of cards named/i.test(text)) return Infinity
  const upTo = /A deck can have up to (\w+) cards named/i.exec(text)
  if (upTo) return NUMBER_WORDS[upTo[1].toLowerCase()] ?? (Number(upTo[1]) || 1)
  return 1
}

/** Legendary creatures, Backgrounds, and cards that say they can be your commander. */
export function canBeCommander(card: ScryfallCard): boolean {
  const front = frontTypeLine(card)
  if (/\bLegendary\b/.test(front) && /\b(Creature|Background)\b/.test(front)) return true
  return /can be your commander/i.test(oracleText(card))
}

const count = (entries: ResolvedEntry[]) => entries.reduce((n, e) => n + e.quantity, 0)

/**
 * MTGO and some exporters list the commander alone in the sideboard. With no commander
 * section, a 99-card main deck and a single sideboard card that can be a commander,
 * that card is taken as the commander.
 */
export function inferCommander(entries: ResolvedEntry[]): ResolvedEntry[] {
  if (entries.some((e) => e.section === 'commander')) return entries
  const side = entries.filter((e) => e.section === 'sideboard')
  const main = entries.filter((e) => e.section === 'main')
  const [only] = side
  if (
    count(main) === COMMANDER_DECK_SIZE - 1 &&
    side.length === 1 &&
    only.quantity === 1 &&
    canBeCommander(only.card)
  ) {
    return entries.map((e) => (e === only ? { ...e, section: 'commander' } : e))
  }
  return entries
}

export type CommanderRule = 'size' | 'commanders' | 'singleton' | 'identity' | 'legality'

export interface Offender {
  name: string
  /** singleton: copies in the deck. */
  quantity?: number
  /** identity: the card's colors that the commander doesn't have. */
  outside?: Color[]
  /** legality: Scryfall's status, e.g. "banned". */
  status?: string
}

export interface RuleCheck {
  rule: CommanderRule
  passed: boolean
  offenders: Offender[]
}

export interface CommanderReport {
  commanders: ResolvedEntry[]
  /** The commanders' combined color identity, in WUBRG order. Empty means colorless. */
  identity: Color[]
  /** Main deck plus commanders. */
  deckSize: number
  checks: RuleCheck[]
}

/** Checks a deck against Commander's deck-building rules, or returns null if it has no commander. */
export function checkCommander(entries: ResolvedEntry[]): CommanderReport | null {
  const commanders = entries.filter((e) => e.section === 'commander')
  if (!commanders.length) return null
  const inDeck = entries.filter((e) => e.section !== 'sideboard')

  const identitySet = new Set(commanders.flatMap((e) => e.card.color_identity))
  const identity = COLORS.filter((c) => identitySet.has(c))
  const deckSize = count(inDeck)

  const commanderCount = count(commanders)
  const commanderOffenders =
    commanderCount > MAX_COMMANDERS
      ? commanders.map((e) => ({ name: e.card.name }))
      : commanders.filter((e) => !canBeCommander(e.card)).map((e) => ({ name: e.card.name }))

  // The same card can appear in two sections (commander and main): add the copies up.
  const copies = new Map<string, { card: ScryfallCard; quantity: number }>()
  for (const e of inDeck) {
    const seen = copies.get(e.card.id)
    copies.set(e.card.id, { card: e.card, quantity: (seen?.quantity ?? 0) + e.quantity })
  }
  const singletonOffenders = [...copies.values()]
    .filter(({ card, quantity }) => quantity > copyLimit(card))
    .map(({ card, quantity }) => ({ name: card.name, quantity }))

  const identityOffenders = [...copies.values()]
    .map(({ card }) => ({
      name: card.name,
      outside: COLORS.filter((c) => card.color_identity.includes(c) && !identitySet.has(c)),
    }))
    .filter((o) => o.outside.length)

  const legalityOffenders = [...copies.values()]
    .filter(({ card }) => card.legalities?.commander && card.legalities.commander !== 'legal')
    .map(({ card }) => ({ name: card.name, status: card.legalities!.commander }))

  const check = (rule: CommanderRule, offenders: Offender[], passed = !offenders.length) => ({
    rule,
    passed,
    offenders,
  })

  return {
    commanders,
    identity,
    deckSize,
    checks: [
      check('size', [], deckSize === COMMANDER_DECK_SIZE),
      check('commanders', commanderOffenders, !commanderOffenders.length),
      check('singleton', singletonOffenders),
      check('identity', identityOffenders),
      check('legality', legalityOffenders),
    ],
  }
}
