import type { DeckStats } from '../lib/stats'

/** The deck's headline numbers as one ruled strip, like a score line, not four boxes. */
export function DeckLedger({ stats, commanders = 0 }: { stats: DeckStats; commanders?: number }) {
  const landShare = Math.round((stats.lands / stats.totalCards) * 100)
  const pile = commanders ? 'library' : 'deck'
  const items = [
    {
      value: stats.totalCards,
      label: commanders
        ? `cards in the library, plus ${commanders === 1 ? 'the commander' : `${commanders} commanders`}`
        : 'cards in the main deck',
    },
    { value: stats.lands, label: `lands, ${landShare}% of the ${pile}` },
    { value: stats.nonLands, label: 'nonland cards' },
    { value: stats.averageMv.toFixed(2), label: 'average mana value' },
  ]
  // Dividers follow the grid: 2 columns on phones, 4 from md up.
  const dividers = [
    '',
    'border-l pl-5',
    'border-t md:border-t-0 md:border-l md:pl-5',
    'border-t border-l pl-5 md:border-t-0',
  ]
  return (
    <dl className="grid grid-cols-2 border-y-[1.5px] border-lichen/50 md:grid-cols-4">
      {items.map((item, i) => (
        <div
          key={item.label}
          className={`flex flex-col-reverse justify-end py-3.5 pr-4 border-lichen/30 ${dividers[i]}`}
        >
          <dt className="text-sm text-lichen">{item.label}</dt>
          <dd className="font-display text-[2.75rem] leading-none font-semibold tabular-nums">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
