import type { DeckEntry } from './decklist'
import type { ScryfallCard } from './scryfall'

export interface ResolvedEntry extends DeckEntry {
  card: ScryfallCard
}

export const COLORS = ['W', 'U', 'B', 'R', 'G'] as const
export type Color = (typeof COLORS)[number]

export const CARD_TYPES = [
  'Creature',
  'Planeswalker',
  'Battle',
  'Instant',
  'Sorcery',
  'Artifact',
  'Enchantment',
  'Land',
  'Other',
] as const
export type CardType = (typeof CARD_TYPES)[number]

/** Front face's type line ("Sorcery // Land" → "Sorcery"). */
export const frontTypeLine = (card: ScryfallCard) =>
  card.card_faces?.[0]?.type_line ?? card.type_line.split(' // ')[0]

export const manaCost = (card: ScryfallCard) =>
  card.mana_cost || card.card_faces?.[0]?.mana_cost || ''

export const isLand = (card: ScryfallCard) => /\bLand\b/.test(frontTypeLine(card))

/** Primary type used for grouping. Artifact Creature → Creature, Artifact Land → Land. */
export function primaryType(card: ScryfallCard): CardType {
  const line = frontTypeLine(card)
  if (/\bLand\b/.test(line)) return 'Land'
  return CARD_TYPES.find((t) => new RegExp(`\\b${t}\\b`).test(line)) ?? 'Other'
}

/** Colored pips in a mana cost. Hybrid symbols count toward each of their colors. */
export function countPips(cost: string): Record<Color, number> {
  const pips: Record<Color, number> = { W: 0, U: 0, B: 0, R: 0, G: 0 }
  for (const [, symbol] of cost.matchAll(/\{([^}]+)\}/g)) {
    for (const c of COLORS) if (symbol.includes(c)) pips[c]++
  }
  return pips
}

export interface CurveBucket {
  mv: string
  creatures: number
  other: number
}

export interface DeckStats {
  totalCards: number
  lands: number
  nonLands: number
  averageMv: number
  curve: CurveBucket[]
  types: { type: CardType; count: number }[]
  colors: { color: Color; pips: number; sources: number }[]
}

export const MAX_CURVE_BUCKET = 7

/**
 * Stats for the cards you draw from: the main deck. The sideboard and the commander
 * (which starts in the command zone, not the library) are left out.
 *
 * Pass the commander's color identity to count only the colors a land can really make:
 * in Commander, mana outside the identity comes out colorless (rule 903.4f), so a
 * Command Tower in a mono-red deck is a red source only.
 */
export function computeStats(entries: ResolvedEntry[], identity?: readonly Color[]): DeckStats {
  const main = entries.filter((e) => e.section === 'main')
  const curve: CurveBucket[] = Array.from({ length: MAX_CURVE_BUCKET + 1 }, (_, mv) => ({
    mv: mv === MAX_CURVE_BUCKET ? `${mv}+` : String(mv),
    creatures: 0,
    other: 0,
  }))
  const typeCounts = new Map<CardType, number>()
  const pips: Record<Color, number> = { W: 0, U: 0, B: 0, R: 0, G: 0 }
  const sources: Record<Color, number> = { W: 0, U: 0, B: 0, R: 0, G: 0 }
  let totalCards = 0
  let lands = 0
  let mvSum = 0

  for (const { card, quantity } of main) {
    totalCards += quantity
    const type = primaryType(card)
    typeCounts.set(type, (typeCounts.get(type) ?? 0) + quantity)

    if (isLand(card)) {
      lands += quantity
      for (const c of card.produced_mana ?? []) {
        if (!(c in sources)) continue
        if (identity && !identity.includes(c as Color)) continue
        sources[c as Color] += quantity
      }
      continue
    }

    mvSum += card.cmc * quantity
    const bucket = curve[Math.min(Math.floor(card.cmc), MAX_CURVE_BUCKET)]
    if (type === 'Creature') bucket.creatures += quantity
    else bucket.other += quantity

    const cardPips = countPips(manaCost(card))
    for (const c of COLORS) pips[c] += cardPips[c] * quantity
  }

  const nonLands = totalCards - lands
  return {
    totalCards,
    lands,
    nonLands,
    averageMv: nonLands ? mvSum / nonLands : 0,
    curve,
    types: CARD_TYPES.filter((t) => typeCounts.has(t)).map((type) => ({
      type,
      count: typeCounts.get(type)!,
    })),
    colors: COLORS.filter((c) => pips[c] || sources[c]).map((color) => ({
      color,
      pips: pips[color],
      sources: sources[color],
    })),
  }
}
