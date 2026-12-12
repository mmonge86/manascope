import { COMMANDER_SAMPLE_DECK, SAMPLE_DECK } from '../lib/sampleDeck'
import { Zone } from './Zone'

interface Props {
  value: string
  onChange: (value: string) => void
  onAnalyze: () => void
  loading: boolean
}

export function DeckInput({ value, onChange, onAnalyze, loading }: Props) {
  return (
    <Zone title="Library" className="pt-9">
      <form
        className="flex flex-col"
        onSubmit={(e) => {
          e.preventDefault()
          onAnalyze()
        }}
      >
        <label htmlFor="decklist" className="mb-2 text-sm text-lichen">
          Decklist from Arena, MTGO, Moxfield or Archidekt
        </label>
        <textarea
          id="decklist"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) onAnalyze()
          }}
          spellCheck={false}
          placeholder={'4 Lightning Bolt\n4 Goblin Guide\n20 Mountain\n\nSideboard\n2 Duress'}
          className="h-52 resize-y rounded-[10px] border-[1.5px] border-lichen/35 bg-well px-3.5 py-3 text-sm leading-relaxed tabular-nums placeholder:text-lichen/70 lg:h-96"
        />
        <p className="mt-2 text-sm text-lichen">Press ⌘ or Ctrl + Enter to analyze.</p>
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="mt-4 min-h-12 rounded-[10px] bg-bone px-4 text-base font-bold text-felt transition-[filter] hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Fetching cards from Scryfall…' : 'Analyze deck'}
        </button>
        <p className="mt-2 text-center text-sm text-lichen">Or load a sample deck:</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChange(SAMPLE_DECK)}
            className="min-h-11 text-lichen underline underline-offset-[3px] hover:text-bone"
          >
            Modern Burn
          </button>
          <button
            type="button"
            onClick={() => onChange(COMMANDER_SAMPLE_DECK)}
            className="min-h-11 text-lichen underline underline-offset-[3px] hover:text-bone"
          >
            Commander
          </button>
        </div>
      </form>
    </Zone>
  )
}
