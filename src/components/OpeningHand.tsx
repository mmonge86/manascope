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
import { Panel } from './Panel'

const HAND = 7
const KEEP_MIN = 2
const KEEP_MAX = 4
const TURNS = [1, 2, 3, 4, 5, 6]

export function OpeningHand({ stats }: { stats: DeckStats }) {
  const N = stats.totalCards
  const K = stats.lands
  const dist = distribution(N, K, HAND).map((p, lands) => ({
    lands,
    p,
    keep: lands >= KEEP_MIN && lands <= KEEP_MAX,
  }))
  const keepable = dist.filter((d) => d.keep).reduce((a, d) => a + d.p, 0)

  return (
    <Panel
      title="Mano inicial y caídas de tierra"
      subtitle={`Probabilidad hipergeométrica con ${K} tierras en ${N} cartas`}
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <p className="text-xs text-[var(--text-secondary)]">
            Probabilidad de {KEEP_MIN}–{KEEP_MAX} tierras en 7 cartas
          </p>
          <p className="text-3xl font-semibold tabular-nums">{pct(keepable)}</p>
          <div className="mt-3 h-44">
            <ResponsiveContainer>
              <BarChart data={dist} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--grid)" />
                <XAxis
                  dataKey="lands"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                />
                <YAxis
                  tickFormatter={(v: number) => `${Math.round(v * 100)}%`}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const d = payload[0].payload as (typeof dist)[number]
                    return (
                      <TooltipBox
                        title={`${d.lands} tierra${d.lands === 1 ? '' : 's'} en mano`}
                        rows={[{ label: 'Probabilidad', value: pct(d.p) }]}
                      />
                    )
                  }}
                />
                <Bar dataKey="p" radius={[4, 4, 0, 0]} maxBarSize={32}>
                  {dist.map((d) => (
                    <Cell key={d.lands} fill="var(--series-1)" fillOpacity={d.keep ? 1 : 0.35} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Eje X: tierras en la mano inicial. Barras sólidas = rango jugable.
          </p>
        </div>

        <div>
          <p className="mb-2 text-xs text-[var(--text-secondary)]">
            Probabilidad de haber jugado una tierra cada turno (al menos <em>N</em> tierras vistas
            en el turno <em>N</em>)
          </p>
          <table className="w-full text-sm tabular-nums">
            <thead className="text-xs text-[var(--text-secondary)]">
              <tr className="border-b border-neutral-800">
                <th className="py-1.5 text-left font-normal">Turno</th>
                <th className="py-1.5 text-right font-normal">Empezando</th>
                <th className="py-1.5 text-right font-normal">Robando</th>
              </tr>
            </thead>
            <tbody>
              {TURNS.map((t) => (
                <tr key={t} className="border-b border-neutral-800/60">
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
    </Panel>
  )
}
