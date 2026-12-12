import { useState } from 'react'
import { atLeast, cardsSeen } from '../lib/hypergeometric'
import type { DeckStats, ResolvedEntry } from '../lib/stats'
import { pct } from '../lib/format'
import { Zone } from './Zone'

const CUSTOM = '__custom__'

interface Props {
  entries: ResolvedEntry[]
  stats: DeckStats
  /** Multiplayer Commander: nobody skips their first draw, so start on the draw. */
  multiplayer?: boolean
}

export function DrawCalculator({ entries, stats, multiplayer = false }: Props) {
  const main = entries.filter((e) => e.section === 'main')
  const [selected, setSelected] = useState(main[0]?.name ?? CUSTOM)
  const [customCopies, setCustomCopies] = useState(4)
  const [wanted, setWanted] = useState(1)
  const [turn, setTurn] = useState(3)
  const [onThePlay, setOnThePlay] = useState(!multiplayer)

  const copies =
    selected === CUSTOM ? customCopies : (main.find((e) => e.name === selected)?.quantity ?? 0)
  const seen = cardsSeen(turn, onThePlay)
  const p = atLeast(stats.totalCards, copies, seen, wanted)

  const input = 'min-h-11 rounded-[10px] border-[1.5px] border-lichen/35 bg-well px-3 text-bone'
  const label = 'flex flex-col gap-1.5 text-sm text-lichen'

  return (
    <Zone title="Draw odds" note="How likely are you to have that card when you need it?">
      <div className="grid grid-cols-2 gap-3">
        <label className={`col-span-2 ${label}`}>
          Card
          <select className={input} value={selected} onChange={(e) => setSelected(e.target.value)}>
            {main.map((e) => (
              <option key={e.name} value={e.name}>
                {e.quantity} × {e.card.name}
              </option>
            ))}
            <option value={CUSTOM}>Custom…</option>
          </select>
        </label>
        {selected === CUSTOM && (
          <label className={`col-span-2 ${label}`}>
            Copies in deck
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
        <label className={label}>
          At least
          <input
            type="number"
            min={1}
            max={Math.max(1, copies)}
            className={input}
            value={wanted}
            onChange={(e) => setWanted(Math.max(1, Number(e.target.value)))}
          />
        </label>
        <label className={label}>
          By turn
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
      <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label="Turn order">
        {[true, false].map((play) => (
          <button
            key={String(play)}
            type="button"
            aria-pressed={onThePlay === play}
            onClick={() => setOnThePlay(play)}
            className={`min-h-11 rounded-[10px] border-[1.5px] px-2 text-[15px] whitespace-nowrap ${onThePlay === play ? 'border-bone bg-bone font-bold text-felt' : 'border-lichen/35 text-bone hover:border-lichen'}`}
          >
            {play ? 'On the play' : 'On the draw'}
          </button>
        ))}
      </div>
      <p className="mt-5 font-display text-5xl leading-none font-semibold tabular-nums">{pct(p)}</p>
      <p className="mt-1.5 text-lichen">
        to see {copies === 1 ? 'your one copy' : `at least ${wanted} of ${copies} copies`} in {seen}{' '}
        cards, by turn {turn} {onThePlay ? 'on the play' : 'on the draw'}.
      </p>
    </Zone>
  )
}
