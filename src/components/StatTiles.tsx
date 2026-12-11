import type { DeckStats } from '../lib/stats'

export function StatTiles({ stats }: { stats: DeckStats }) {
  const tiles = [
    { label: 'Cards (main deck)', value: stats.totalCards },
    {
      label: 'Lands',
      value: stats.lands,
      hint: `${((stats.lands / stats.totalCards) * 100).toFixed(0)}% of the deck`,
    },
    { label: 'Nonlands', value: stats.nonLands },
    {
      label: 'Average mana value',
      value: stats.averageMv.toFixed(2),
      hint: 'excluding lands',
    },
  ]
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {tiles.map((t) => (
        <div
          key={t.label}
          className="rounded-xl border border-neutral-800 bg-[var(--surface-1)] p-4"
        >
          <p className="text-xs text-[var(--text-secondary)]">{t.label}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{t.value}</p>
          {t.hint && <p className="text-xs text-[var(--text-secondary)]">{t.hint}</p>}
        </div>
      ))}
    </div>
  )
}
