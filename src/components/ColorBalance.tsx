import type { DeckStats } from '../lib/stats'
import { ManaSymbol } from './ManaCost'
import { Legend, Panel } from './Panel'

const PIPS = 'var(--series-1)'
const SOURCES = 'var(--series-2)'

const COLOR_NAMES = { W: 'Blanco', U: 'Azul', B: 'Negro', R: 'Rojo', G: 'Verde' } as const

export function ColorBalance({ stats }: { stats: DeckStats }) {
  const totalPips = stats.colors.reduce((a, c) => a + c.pips, 0)
  if (!stats.colors.length) {
    return (
      <Panel title="Balance de colores">
        <p className="text-sm text-[var(--text-secondary)]">Mazo incoloro.</p>
      </Panel>
    )
  }
  return (
    <Panel
      title="Balance de colores"
      subtitle="% de símbolos de maná que pide cada color vs. % de tierras que lo producen"
    >
      <Legend
        items={[
          { label: 'Demanda (símbolos)', color: PIPS },
          { label: 'Fuentes (tierras)', color: SOURCES },
        ]}
      />
      <ul className="mt-4 flex flex-col gap-4">
        {stats.colors.map((c) => {
          const demand = totalPips ? c.pips / totalPips : 0
          const supply = stats.lands ? c.sources / stats.lands : 0
          return (
            <li key={c.color} className="grid grid-cols-[88px_1fr] items-center gap-3">
              <span className="flex items-center gap-2 text-sm">
                <ManaSymbol symbol={c.color} size={18} />
                {COLOR_NAMES[c.color]}
              </span>
              <div className="flex flex-col gap-1.5">
                <Bar
                  value={demand}
                  color={PIPS}
                  label={`${c.pips} símbolos · ${(demand * 100).toFixed(0)}%`}
                />
                <Bar
                  value={supply}
                  color={SOURCES}
                  label={`${c.sources} de ${stats.lands} tierras · ${(supply * 100).toFixed(0)}%`}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}

function Bar({ value, color, label }: { value: number; color: string; label: string }) {
  return (
    <div className="flex items-center gap-2" title={label}>
      <div className="h-2 flex-1 rounded-full bg-neutral-800">
        <div
          className="h-2 rounded-full"
          style={{ width: `${Math.min(value, 1) * 100}%`, background: color }}
        />
      </div>
      <span className="w-40 shrink-0 text-xs tabular-nums text-[var(--text-secondary)]">
        {label}
      </span>
    </div>
  )
}
