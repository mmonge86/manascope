import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { atLeast, cardsSeen, distribution } from '../lib/hypergeometric'
import type { DeckStats } from '../lib/stats'
import { TooltipBox } from './ChartTooltip'
import { pct } from '../lib/format'
import { AETHER, axisTick, gridStroke, hoverCursor } from './chartTheme'
import { Zone } from './Zone'

const HAND = 7
const KEEP_MIN = 2
const KEEP_MAX = 4
const TURNS = [1, 2, 3, 4, 5, 6]

export function OpeningHand({
  stats,
  multiplayer = false,
}: {
  stats: DeckStats
  multiplayer?: boolean
}) {
  const N = stats.totalCards
  const K = stats.lands
  const dist = distribution(N, K, HAND).map((p, lands) => ({
    lands,
    p,
    keep: lands >= KEEP_MIN && lands <= KEEP_MAX,
  }))
  const keepable = dist.filter((d) => d.keep).reduce((a, d) => a + d.p, 0)

  return (
    <Zone
      title="Opening hand"
      note={
        `Hypergeometric odds with ${K} lands in ${N} cards.` +
        (multiplayer
          ? ' In multiplayer Commander nobody skips their first draw: read On the draw.'
          : '')
      }
    >
      <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <p className="text-sm text-lichen">
            A keepable {KEEP_MIN} to {KEEP_MAX} lands in seven cards
          </p>
          <p className="mt-0.5 font-display text-5xl leading-none font-semibold tabular-nums">
            {pct(keepable)}
          </p>
          <div className="mt-3 h-40">
            <ResponsiveContainer>
              <BarChart data={dist} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={gridStroke} />
                <XAxis dataKey="lands" tickLine={false} axisLine={false} tick={axisTick} />
                <YAxis
                  tickFormatter={(v: number) => `${Math.round(v * 100)}%`}
                  tickLine={false}
                  axisLine={false}
                  tick={axisTick}
                />
                <Tooltip
                  cursor={hoverCursor}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const d = payload[0].payload as (typeof dist)[number]
                    return (
                      <TooltipBox
                        title={`${d.lands} land${d.lands === 1 ? '' : 's'} in hand`}
                        rows={[{ label: 'Probability', value: pct(d.p) }]}
                      />
                    )
                  }}
                />
                <Bar dataKey="p" radius={[4, 4, 0, 0]} maxBarSize={32}>
                  {dist.map((d) => (
                    <Cell key={d.lands} fill={AETHER} fillOpacity={d.keep ? 1 : 0.32} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-1 text-sm text-lichen">
            Lands in the opening seven. Solid bars are keepable.
          </p>
        </div>

        <div className="min-w-0">
          <table className="w-full tabular-nums">
            <caption className="pb-2 text-left text-sm text-lichen">
              Hitting every land drop through turn <em>N</em>
            </caption>
            <thead className="text-sm text-lichen">
              <tr>
                <th scope="col" className="py-1.5 text-left font-normal">
                  Turn
                </th>
                <th scope="col" className="py-1.5 text-right font-normal">
                  On the play
                </th>
                <th scope="col" className="py-1.5 text-right font-normal">
                  On the draw
                </th>
              </tr>
            </thead>
            <tbody>
              {TURNS.map((t) => (
                <tr key={t} className="border-t border-lichen/25">
                  <td className="py-1.5">{t}</td>
                  <td className="py-1.5 text-right">{pct(atLeast(N, K, cardsSeen(t, true), t))}</td>
                  <td className="py-1.5 text-right">
                    {pct(atLeast(N, K, cardsSeen(t, false), t))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Zone>
  )
}
