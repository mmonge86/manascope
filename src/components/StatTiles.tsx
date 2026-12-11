import type { DeckStats } from '../lib/stats'

export function StatTiles({ stats }: { stats: DeckStats }) {
  const tiles = [
    { label: 'Cartas (main)', value: stats.totalCards },
    {
      label: 'Tierras',
      value: stats.lands,
      hint: `${((stats.lands / stats.totalCards) * 100).toFixed(0)}% del mazo`,
    },
    { label: 'No-tierras', value: stats.nonLands },
    {
      label: 'Valor de maná promedio',
      value: stats.averageMv.toFixed(2),
      hint: 'sin contar tierras',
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
