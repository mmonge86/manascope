import type { DeckStats } from '../lib/stats'
import { AETHER, BRASS } from './chartTheme'
import { ManaSymbol } from './ManaSymbol'
import { Legend, Zone } from './Zone'

const COLOR_NAMES = { W: 'White', U: 'Blue', B: 'Black', R: 'Red', G: 'Green' } as const

export function ColorBalance({ stats }: { stats: DeckStats }) {
  const totalPips = stats.colors.reduce((a, c) => a + c.pips, 0)
  if (!stats.colors.length) {
    return (
      <Zone title="Color balance">
        <p className="text-lichen">This deck is colorless, so there is nothing to balance.</p>
      </Zone>
    )
  }
  return (
    <Zone
      title="Color balance"
      note="How much of the deck's mana each color asks for, against how many lands can make it."
    >
      <ul className="flex flex-col gap-5">
        {stats.colors.map((c) => {
          const demand = totalPips ? c.pips / totalPips : 0
          const supply = stats.lands ? c.sources / stats.lands : 0
          return (
            <li
              key={c.color}
              className="grid items-center gap-x-4 gap-y-2 sm:grid-cols-[96px_minmax(0,1fr)]"
            >
              <span className="flex items-center gap-2.5">
                <ManaSymbol symbol={c.color} size={22} />
                {COLOR_NAMES[c.color]}
              </span>
              <div className="flex min-w-0 flex-col gap-2">
                <Meter
                  value={demand}
                  color={AETHER}
                  label={`${c.pips} symbols, ${Math.round(demand * 100)}%`}
                />
                <Meter
                  value={supply}
                  color={BRASS}
                  label={`${c.sources} of ${stats.lands} lands, ${Math.round(supply * 100)}%`}
                />
              </div>
            </li>
          )
        })}
      </ul>
      <div className="mt-5">
        <Legend
          items={[
            { label: 'Demand: mana symbols', color: AETHER },
            { label: 'Sources: lands', color: BRASS },
          ]}
        />
      </div>
    </Zone>
  )
}

function Meter({ value, color, label }: { value: number; color: string; label: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_9.5rem] items-center gap-3">
      <div className="h-2.5 rounded-full bg-well">
        <div
          className="h-2.5 rounded-full"
          style={{ width: `${Math.min(value, 1) * 100}%`, background: color }}
        />
      </div>
      <span className="text-sm tabular-nums">{label}</span>
    </div>
  )
}
