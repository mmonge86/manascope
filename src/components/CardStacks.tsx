import { CARD_TYPES, primaryType, type ResolvedEntry } from '../lib/stats'
import { Zone } from './Zone'

const TYPE_LABELS: Record<string, string> = {
  Creature: 'Creatures',
  Planeswalker: 'Planeswalkers',
  Battle: 'Battles',
  Instant: 'Instants',
  Sorcery: 'Sorceries',
  Artifact: 'Artifacts',
  Enchantment: 'Enchantments',
  Land: 'Lands',
  Other: 'Other',
}

/** Each card joins the deal a little after the previous one; the whole deal stays under a second. */
const DEAL_STEP_MS = 30
const DEAL_MAX_MS = 900

const imageOf = (e: ResolvedEntry) =>
  e.card.image_uris?.normal ?? e.card.card_faces?.[0]?.image_uris?.normal

const byCurve = (a: ResolvedEntry, b: ResolvedEntry) =>
  a.card.cmc - b.card.cmc || a.card.name.localeCompare(b.card.name)

/** The signature element: the deck as overlapping stacks of real cards, one per card type. */
export function CardStacks({ entries }: { entries: ResolvedEntry[] }) {
  const main = entries.filter((e) => e.section !== 'sideboard')
  const side = entries.filter((e) => e.section === 'sideboard')

  const stacks: { key: string; label: string; cards: ResolvedEntry[] }[] = [
    ...CARD_TYPES.map((type) => ({
      key: type,
      label: TYPE_LABELS[type],
      cards: main.filter((e) => primaryType(e.card) === type).sort(byCurve),
    })),
    { key: 'Sideboard', label: 'Sideboard', cards: [...side].sort(byCurve) },
  ].filter((s) => s.cards.length)

  // Deal order runs through the stacks left to right: each card's position in that order.
  const firstIndex = stacks.map((_, i) =>
    stacks.slice(0, i).reduce((n, s) => n + s.cards.length, 0),
  )
  return (
    <Zone
      title="The deck, in stacks"
      note="Hover or tab to a card to lift it out of its stack. Select it to open it on Scryfall."
      className="pt-10"
    >
      <div className="-mx-3 flex gap-x-6 gap-y-8 overflow-x-auto px-3 pt-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {stacks.map((stack, stackIndex) => (
          <div key={stack.key} className="w-[150px] flex-none">
            <h3 className="mb-2.5 font-display text-xl font-semibold">
              {stack.label}{' '}
              <span className="font-sans text-sm font-normal text-lichen tabular-nums">
                {stack.cards.reduce((n, e) => n + e.quantity, 0)}
              </span>
            </h3>
            {stack.cards.map((e, i) => {
              const delay = Math.min((firstIndex[stackIndex] + i) * DEAL_STEP_MS, DEAL_MAX_MS)
              const src = imageOf(e)
              return (
                <a
                  key={`${e.section}-${e.card.id}`}
                  href={e.card.scryfall_uri}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${e.quantity} ${e.card.name}, opens on Scryfall`}
                  className="deck-card bg-well"
                  style={{ animationDelay: `${delay}ms` }}
                >
                  {src ? (
                    <img
                      src={src}
                      alt=""
                      loading="lazy"
                      className="size-full rounded-[7px]"
                      width={150}
                      height={209}
                    />
                  ) : (
                    <span className="block p-2 text-sm font-bold">{e.card.name}</span>
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 -left-2.5 grid h-6 min-w-6 place-items-center rounded-full bg-bone px-1.5 text-sm font-bold text-felt tabular-nums"
                  >
                    {e.quantity}
                  </span>
                </a>
              )
            })}
          </div>
        ))}
      </div>
    </Zone>
  )
}
