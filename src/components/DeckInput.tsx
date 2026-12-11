import { SAMPLE_DECK } from '../lib/sampleDeck'

interface Props {
  value: string
  onChange: (value: string) => void
  onAnalyze: () => void
  loading: boolean
}

export function DeckInput({ value, onChange, onAnalyze, loading }: Props) {
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        onAnalyze()
      }}
    >
      <label htmlFor="decklist" className="text-sm font-semibold">
        Decklist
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
        className="h-80 resize-y rounded-lg border border-neutral-800 bg-neutral-950 p-3 font-mono text-xs leading-relaxed text-neutral-200 outline-none focus:border-[var(--series-1)]"
      />
      <p className="text-xs text-[var(--text-secondary)]">
        Acepta exportaciones de Arena, MTGO, Moxfield y Archidekt. ⌘/Ctrl + Enter para analizar.
      </p>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="flex-1 rounded-lg bg-[var(--series-1)] px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
        >
          {loading ? 'Consultando Scryfall…' : 'Analizar'}
        </button>
        <button
          type="button"
          onClick={() => onChange(SAMPLE_DECK)}
          className="rounded-lg border border-neutral-700 px-4 py-2 text-sm text-neutral-300 transition hover:bg-neutral-800"
        >
          Mazo de ejemplo
        </button>
      </div>
    </form>
  )
}
