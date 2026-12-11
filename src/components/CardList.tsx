import { useState } from 'react'
import { CARD_TYPES, manaCost, primaryType, type ResolvedEntry } from '../lib/stats'
import { ManaCost } from './ManaCost'
import { Panel } from './Panel'

const TYPE_LABELS: Record<string, string> = {
  Creature: 'Criaturas',
  Planeswalker: 'Planeswalkers',
  Battle: 'Batallas',
  Instant: 'Instantáneos',
  Sorcery: 'Conjuros',
  Artifact: 'Artefactos',
  Enchantment: 'Encantamientos',
  Land: 'Tierras',
  Other: 'Otros',
}

const imageOf = (e: ResolvedEntry) =>
  e.card.image_uris?.normal ?? e.card.card_faces?.[0]?.image_uris?.normal

export function CardList({ entries }: { entries: ResolvedEntry[] }) {
  const [preview, setPreview] = useState<ResolvedEntry | null>(null)
  const main = entries.filter((e) => e.section !== 'sideboard')
  const side = entries.filter((e) => e.section === 'sideboard')

  const groups = CARD_TYPES.map((type) => ({
    type,
    cards: main.filter((e) => primaryType(e.card) === type).sort((a, b) => a.card.cmc - b.card.cmc),
  })).filter((g) => g.cards.length)
  if (side.length) groups.push({ type: 'Other', cards: side })

  const shown = preview ?? main[0]

  return (
    <Panel title="Lista" subtitle="Pasa el cursor por una carta para verla">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_200px]">
        <div className="columns-1 gap-6 sm:columns-2">
          {groups.map((g, i) => {
            const isSide = i === groups.length - 1 && side.length > 0
            const label = isSide ? 'Sideboard' : TYPE_LABELS[g.type]
            const count = g.cards.reduce((a, e) => a + e.quantity, 0)
            return (
              <div key={label} className="mb-4 break-inside-avoid">
                <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  {label} ({count})
                </h3>
                <ul>
                  {g.cards.map((e) => (
                    <li
                      key={`${e.section}-${e.card.id}`}
                      onMouseEnter={() => setPreview(e)}
                      className="flex items-center gap-2 rounded px-1.5 py-0.5 text-sm hover:bg-neutral-800"
                    >
                      <span className="w-5 text-right tabular-nums text-[var(--text-secondary)]">
                        {e.quantity}
                      </span>
                      <a
                        href={e.card.scryfall_uri}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 truncate hover:underline"
                      >
                        {e.card.name}
                      </a>
                      <ManaCost cost={manaCost(e.card)} />
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
        {shown && imageOf(shown) && (
          <img
            src={imageOf(shown)}
            alt={shown.card.name}
            className="sticky top-4 hidden w-full rounded-xl md:block"
          />
        )}
      </div>
    </Panel>
  )
}
