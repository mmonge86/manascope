import { useEffect, useState } from 'react'
import { CardList } from './components/CardList'
import { ColorBalance } from './components/ColorBalance'
import { DeckInput } from './components/DeckInput'
import { DrawCalculator } from './components/DrawCalculator'
import { ManaCurveChart } from './components/ManaCurveChart'
import { OpeningHand } from './components/OpeningHand'
import { StatTiles } from './components/StatTiles'
import { useDeckAnalysis } from './hooks/useDeckAnalysis'
import { parseDecklist, type DeckEntry } from './lib/decklist'

const STORAGE_KEY = 'manascope:decklist'

export default function App() {
  const [text, setText] = useState(() => localStorage.getItem(STORAGE_KEY) ?? '')
  const [entries, setEntries] = useState<DeckEntry[]>([])
  const { analysis, isFetching, error } = useDeckAnalysis(entries)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, text)
  }, [text])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">
          Mana<span className="text-[var(--series-1)]">scope</span>
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Pega tu decklist de Magic: The Gathering y obtén su curva, balance de colores y
          probabilidades de robo.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <DeckInput
            value={text}
            onChange={setText}
            onAnalyze={() => setEntries(parseDecklist(text))}
            loading={isFetching}
          />
        </aside>

        <main className="flex min-w-0 flex-col gap-6">
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-900 bg-red-950/40 p-3 text-sm text-red-200"
            >
              No se pudo consultar Scryfall: {error.message}
            </p>
          )}
          {analysis?.missing.length ? (
            <p
              role="status"
              className="rounded-lg border border-amber-900 bg-amber-950/40 p-3 text-sm text-amber-200"
            >
              ⚠ No se encontraron: {analysis.missing.map((m) => m.name).join(', ')}
            </p>
          ) : null}

          {analysis && analysis.stats.totalCards > 0 ? (
            <>
              <StatTiles stats={analysis.stats} />
              <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <ManaCurveChart curve={analysis.stats.curve} />
                <ColorBalance stats={analysis.stats} />
              </div>
              <OpeningHand stats={analysis.stats} />
              <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                <DrawCalculator
                  key={analysis.resolved.map((e) => e.name).join()}
                  entries={analysis.resolved}
                  stats={analysis.stats}
                />
                <CardList entries={analysis.resolved} />
              </div>
            </>
          ) : (
            !isFetching && (
              <div className="grid h-80 place-items-center rounded-xl border border-dashed border-neutral-800 text-sm text-[var(--text-secondary)]">
                Pega una lista o carga el mazo de ejemplo para empezar.
              </div>
            )
          )}
        </main>
      </div>

      <footer className="mt-12 text-xs text-[var(--text-secondary)]">
        Datos e imágenes de{' '}
        <a className="underline" href="https://scryfall.com">
          Scryfall
        </a>
        . Manascope es contenido de fans no oficial permitido por la Política de Contenido de Fans.
        No está aprobado ni respaldado por Wizards of the Coast.
      </footer>
    </div>
  )
}
