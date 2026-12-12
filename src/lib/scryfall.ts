export interface CardFace {
  name: string
  mana_cost?: string
  type_line?: string
  oracle_text?: string
  image_uris?: { small: string; normal: string }
}

export interface ScryfallCard {
  id: string
  name: string
  mana_cost?: string
  cmc: number
  type_line: string
  colors?: string[]
  color_identity: string[]
  produced_mana?: string[]
  oracle_text?: string
  /** Format legality, e.g. { commander: 'legal' | 'not_legal' | 'banned' | 'restricted' }. */
  legalities?: Record<string, string>
  image_uris?: { small: string; normal: string }
  card_faces?: CardFace[]
  scryfall_uri: string
}

interface CollectionResponse {
  data: ScryfallCard[]
  not_found: { name?: string }[]
}

export interface CollectionResult {
  /** Cards indexed by normalized requested name. */
  cards: Map<string, ScryfallCard>
  notFound: string[]
}

const API = 'https://api.scryfall.com/cards/collection'
/** Scryfall accepts at most 75 identifiers per collection request. */
export const BATCH_SIZE = 75
/** Scryfall asks clients to wait 50–100 ms between requests. */
const REQUEST_DELAY_MS = 100

export const normalizeName = (name: string) => name.toLowerCase().replace(/\s+/g, ' ').trim()

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Every name a card can be referred to by: full name, "A // B" halves and face names. */
export function cardAliases(card: ScryfallCard): string[] {
  const names = [card.name, ...card.name.split(' // ')]
  for (const face of card.card_faces ?? []) names.push(face.name)
  return [...new Set(names.map(normalizeName))]
}

export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size))
  return out
}

export async function fetchCollection(
  names: string[],
  fetchImpl: typeof fetch = fetch,
): Promise<CollectionResult> {
  const unique = [...new Set(names.map(normalizeName))]
  const byAlias = new Map<string, ScryfallCard>()
  const batches = chunk(unique, BATCH_SIZE)

  for (const [i, batch] of batches.entries()) {
    if (i > 0) await sleep(REQUEST_DELAY_MS)
    const res = await fetchImpl(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      // Scryfall's name lookup rejects full split names ("Wear // Tear"); the first half works.
      body: JSON.stringify({ identifiers: batch.map((name) => ({ name: name.split(' // ')[0] })) }),
    })
    if (!res.ok) throw new Error(`Scryfall responded with ${res.status}`)
    const json = (await res.json()) as CollectionResponse
    for (const card of json.data) {
      for (const alias of cardAliases(card)) byAlias.set(alias, card)
    }
  }

  const cards = new Map<string, ScryfallCard>()
  const notFound: string[] = []
  for (const name of unique) {
    const card = byAlias.get(name)
    if (card) cards.set(name, card)
    else notFound.push(name)
  }
  return { cards, notFound }
}
