import { useState } from 'react'
import { atLeast, cardsSeen } from '../lib/hypergeometric'
import type { DeckStats, ResolvedEntry } from '../lib/stats'
import { pct } from '../lib/format'
import { Panel } from './Panel'

const CUSTOM = '__custom__'

export function DrawCalculator({ entries, stats }: { entries: ResolvedEntry[]; stats: DeckStats }) {
  const main = entries.filter((e) => e.section !== 'sideboard')
  const [selected, setSelected] = useState(main[0]?.name ?? CUSTOM)
  const [customCopies, setCustomCopies] = useState(4)
  const [wanted, setWanted] = useState(1)
  const [turn, setTurn] = useState(3)
  const [onThePlay, setOnThePlay] = useState(true)

  const copies =
    selected === CUSTOM ? customCopies : (main.find((e) => e.name === selected)?.quantity ?? 0)
  const seen = cardsSeen(turn, onThePlay)
  const p = atLeast(stats.totalCards, copies, seen, wanted)

  const input =
    'rounded-md border border-neutral-700 bg-neutral-950 px-2 py-1.5 text-sm outline-none focus:border-[var(--series-1)]'

  return (
    <Panel
      title="Calculadora de robo"
      subtitle="¿Qué tan probable es tener esa carta cuando la necesitas?"
    >
      <div className="grid grid-cols-2 gap-3">
        <label className="col-span-2 flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
          Carta
          <select className={input} value={selected} onChange={(e) => setSelected(e.target.value)}>
            {main.map((e) => (
              <option key={e.name} value={e.name}>
                {e.quantity}× {e.card.name}
              </option>
            ))}
            <option value={CUSTOM}>Personalizado…</option>
          </select>
        </label>
        {selected === CUSTOM && (
          <label className="col-span-2 flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
            Copias en el mazo
            <input
              type="number"
              min={0}
              max={stats.totalCards}
              className={input}
              value={customCopies}
              onChange={(e) => setCustomCopies(Number(e.target.value))}
            />
          </label>
        )}
        <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
          Al menos
          <input
            type="number"
            min={1}
            max={Math.max(1, copies)}
            className={input}
            value={wanted}
            onChange={(e) => setWanted(Math.max(1, Number(e.target.value)))}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
          Para el turno
          <input
            type="number"
            min={1}
            max={20}
            className={input}
            value={turn}
            onChange={(e) => setTurn(Math.max(1, Number(e.target.value)))}
          />
        </label>
      </div>
      <div className="mt-3 inline-flex rounded-lg border border-neutral-700 p-0.5 text-xs">
        {[true, false].map((play) => (
          <button
            key={String(play)}
            type="button"
            onClick={() => setOnThePlay(play)}
            className={`rounded-md px-3 py-1 ${onThePlay === play ? 'bg-neutral-700 text-white' : 'text-[var(--text-secondary)]'}`}
          >
            {play ? 'Empezando' : 'Robando'}
          </button>
        ))}
      </div>
      <div className="mt-4 rounded-lg bg-neutral-900 p-4">
        <p className="text-3xl font-semibold tabular-nums">{pct(p)}</p>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          de ver al menos {wanted} de {copies} copias entre {seen} cartas (turno {turn},{' '}
          {onThePlay ? 'empezando' : 'robando'})
        </p>
      </div>
    </Panel>
  )
}
