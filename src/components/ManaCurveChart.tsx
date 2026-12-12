import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { CurveBucket } from '../lib/stats'
import { TooltipBox } from './ChartTooltip'
import { AETHER, BRASS, FELT, axisTick, gridStroke, hoverCursor } from './chartTheme'
import { Legend, Zone } from './Zone'

export function ManaCurveChart({ curve }: { curve: CurveBucket[] }) {
  return (
    <Zone title="Mana curve" note="Nonland cards by mana value.">
      <Legend
        items={[
          { label: 'Creatures', color: AETHER },
          { label: 'Other spells', color: BRASS },
        ]}
      />
      <div className="mt-3 h-56">
        <ResponsiveContainer>
          <BarChart data={curve} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={gridStroke} />
            <XAxis dataKey="mv" tickLine={false} axisLine={false} tick={axisTick} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={axisTick} />
            <Tooltip
              cursor={hoverCursor}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null
                const d = payload[0].payload as CurveBucket
                return (
                  <TooltipBox
                    title={`Mana value ${label}`}
                    rows={[
                      { label: 'Creatures', value: d.creatures, color: AETHER },
                      { label: 'Other spells', value: d.other, color: BRASS },
                      { label: 'Total', value: d.creatures + d.other },
                    ]}
                  />
                )
              }}
            />
            <Bar
              dataKey="creatures"
              stackId="mv"
              fill={AETHER}
              stroke={FELT}
              strokeWidth={2}
              maxBarSize={36}
            />
            <Bar
              dataKey="other"
              stackId="mv"
              fill={BRASS}
              stroke={FELT}
              strokeWidth={2}
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Zone>
  )
}
