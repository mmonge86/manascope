import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { CurveBucket } from '../lib/stats'
import { TooltipBox } from './ChartTooltip'
import { Legend, Panel } from './Panel'

const CREATURES = 'var(--series-1)'
const OTHER = 'var(--series-2)'

export function ManaCurveChart({ curve }: { curve: CurveBucket[] }) {
  return (
    <Panel title="Curva de maná" subtitle="Cartas no-tierra por valor de maná">
      <Legend
        items={[
          { label: 'Criaturas', color: CREATURES },
          { label: 'Otros hechizos', color: OTHER },
        ]}
      />
      <div className="mt-3 h-56">
        <ResponsiveContainer>
          <BarChart data={curve} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--grid)" />
            <XAxis
              dataKey="mv"
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null
                const d = payload[0].payload as CurveBucket
                return (
                  <TooltipBox
                    title={`Valor de maná ${label}`}
                    rows={[
                      { label: 'Criaturas', value: d.creatures, color: CREATURES },
                      { label: 'Otros', value: d.other, color: OTHER },
                      { label: 'Total', value: d.creatures + d.other },
                    ]}
                  />
                )
              }}
            />
            <Bar
              dataKey="creatures"
              stackId="mv"
              fill={CREATURES}
              stroke="var(--surface-1)"
              strokeWidth={2}
              maxBarSize={36}
            />
            <Bar
              dataKey="other"
              stackId="mv"
              fill={OTHER}
              stroke="var(--surface-1)"
              strokeWidth={2}
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  )
}
