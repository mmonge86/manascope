import { useEffect, useState } from 'react'
import { CardStacks } from './components/CardStacks'
import { CommandZone } from './components/CommandZone'
import { ColorBalance } from './components/ColorBalance'
import { DeckInput } from './components/DeckInput'
import { DeckLedger } from './components/DeckLedger'
import { DrawCalculator } from './components/DrawCalculator'
import { ManaCurveChart } from './components/ManaCurveChart'
import { Notice } from './components/Notice'
import { OpeningHand } from './components/OpeningHand'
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

  const missing = analysis?.missing ?? []

  return (
    <div className="mx-auto max-w-[1320px] px-4.5 pt-7 pb-10 sm:px-8 lg:px-12 lg:pt-11 lg:pb-14">
      <header className="mb-9 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 lg:mb-10">
        <h1 className="font-display text-[2.75rem] leading-none font-bold tracking-[-0.01em] lg:text-[3.5rem]">
          Manascope
        </h1>
        <p className="max-w-[46ch] text-lichen lg:text-base">
          Paste a decklist. See its curve, its colors and the odds of every draw.
        </p>
      </header>

      <div className="grid gap-9 lg:grid-cols-[330px_minmax(0,1fr)] lg:items-start lg:gap-10">
        <aside className="lg:sticky lg:top-8">
          <DeckInput
            value={text}
            onChange={setText}
            onAnalyze={() => setEntries(parseDecklist(text))}
            loading={isFetching}
          />
        </aside>

        <main className="flex min-w-0 flex-col gap-9 lg:gap-10">
          {error && (
            <Notice role="alert">
              Scryfall didn't answer ({error.message}). Check your connection and analyze the deck
              again.
            </Notice>
          )}
          {missing.length > 0 && (
            <Notice role="status">
              <strong>{missing.map((m) => m.name).join(', ')}</strong>{' '}
              {missing.length === 1
                ? "isn't on Scryfall under that name"
                : "aren't on Scryfall under those names"}
              . Check the spelling, or try the name of the card's front face.
            </Notice>
          )}

          {analysis && analysis.stats.totalCards > 0 ? (
            <>
              {analysis.commander && <CommandZone report={analysis.commander} />}
              <DeckLedger
                stats={analysis.stats}
                commanders={analysis.commander?.commanders.length ?? 0}
              />
              <div className="grid gap-9 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:gap-8">
                <ManaCurveChart curve={analysis.stats.curve} />
                <ColorBalance stats={analysis.stats} />
              </div>
              <div className="grid gap-9 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:gap-8">
                <OpeningHand stats={analysis.stats} multiplayer={!!analysis.commander} />
                <DrawCalculator
                  key={analysis.resolved.map((e) => e.name).join()}
                  entries={analysis.resolved}
                  stats={analysis.stats}
                  multiplayer={!!analysis.commander}
                />
              </div>
              <CardStacks entries={analysis.resolved} />
            </>
          ) : (
            !isFetching && (
              <div className="grid min-h-80 place-items-center rounded-[18px] border-[1.5px] border-dashed border-lichen/50 p-8 text-center text-lichen">
                <p className="max-w-[36ch]">
                  Your deck goes here. Paste a decklist into the library, or load the sample deck,
                  then analyze it.
                </p>
              </div>
            )
          )}
        </main>
      </div>

      <footer className="mt-14 max-w-[90ch] text-sm text-lichen">
        Card data and images from{' '}
        <a className="underline underline-offset-[3px] hover:text-bone" href="https://scryfall.com">
          Scryfall
        </a>
        . Manascope is unofficial Fan Content permitted under the Fan Content Policy. Not
        approved/endorsed by Wizards of the Coast.
      </footer>
    </div>
  )
}
