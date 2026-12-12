import type { CommanderReport, Offender, RuleCheck } from '../lib/commander'
import { COMMANDER_DECK_SIZE } from '../lib/commander'
import type { ResolvedEntry } from '../lib/stats'
import { ManaSymbol } from './ManaSymbol'
import { Zone } from './Zone'

const COLOR_NAMES = { W: 'white', U: 'blue', B: 'black', R: 'red', G: 'green' } as const

const imageOf = (e: ResolvedEntry) =>
  e.card.image_uris?.normal ?? e.card.card_faces?.[0]?.image_uris?.normal

const listNames = (names: string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`

/** The command zone: the commander, its color identity, and the format's deck-building rules. */
export function CommandZone({ report }: { report: CommanderReport }) {
  const failing = report.checks.filter((c) => !c.passed).length
  return (
    <Zone title="Command zone" className="pt-10">
      <div className="grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-8">
        <div className="flex gap-3">
          {report.commanders.map((e) => {
            const src = imageOf(e)
            return (
              <a
                key={e.card.id}
                href={e.card.scryfall_uri}
                target="_blank"
                rel="noreferrer"
                aria-label={`${e.card.name}, opens on Scryfall`}
                className="block w-[160px] rounded-[8px] bg-well sm:w-[200px]"
              >
                {src ? (
                  <img src={src} alt="" width={200} height={279} className="w-full rounded-[8px]" />
                ) : (
                  <span className="block p-3 font-bold">{e.card.name}</span>
                )}
              </a>
            )
          })}
        </div>

        <div className="min-w-0">
          <p className="font-display text-[1.75rem] leading-tight font-semibold">
            {failing
              ? `Not legal yet: ${failing} ${failing === 1 ? 'rule' : 'rules'} to fix`
              : 'Legal for Commander'}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-lichen">Color identity</span>
            {report.identity.length ? (
              <span className="flex items-center gap-1.5">
                {report.identity.map((c) => (
                  <ManaSymbol key={c} symbol={c} size={22} />
                ))}
                <span className="sr-only">
                  {report.identity.map((c) => COLOR_NAMES[c]).join(', ')}
                </span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <ManaSymbol symbol="C" size={22} />
                colorless
              </span>
            )}
          </div>

          <ul className="mt-5 flex flex-col gap-3">
            {report.checks.map((check) => (
              <li key={check.rule} className="flex gap-3">
                {check.passed ? <PassIcon /> : <FailIcon />}
                <p>
                  <span className="sr-only">{check.passed ? 'Passes: ' : 'Fails: '}</span>
                  <RuleText check={check} report={report} />
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Zone>
  )
}

function RuleText({ check, report }: { check: RuleCheck; report: CommanderReport }) {
  const names = report.commanders.map((e) => e.card.name)
  const { passed, offenders } = check
  switch (check.rule) {
    case 'size':
      return passed ? (
        <>{report.deckSize} cards, counting the commander.</>
      ) : (
        <>
          <strong>{report.deckSize} cards.</strong> A Commander deck has exactly{' '}
          {COMMANDER_DECK_SIZE}, counting the commander.
        </>
      )
    case 'commanders':
      if (passed) return <>{listNames(names)} can lead the deck.</>
      return offenders.length > 2 || names.length > 2 ? (
        <>
          <strong>{names.length} commanders.</strong> A deck has one commander, or two that can
          partner.
        </>
      ) : (
        <>
          <strong>{listNames(offenders.map((o) => o.name))}</strong> can't be a commander: it has to
          be a legendary creature, or say it can be your commander.
        </>
      )
    case 'singleton':
      return passed ? (
        <>One copy of each card, apart from basic lands.</>
      ) : (
        <>
          More than one copy: <Offenders list={offenders} detail={(o) => ` (${o.quantity})`} />.
        </>
      )
    case 'identity':
      return passed ? (
        <>Every card fits the commander's color identity.</>
      ) : (
        <>
          Outside the commander's colors:{' '}
          <Offenders
            list={offenders}
            detail={(o) => (
              <span className="ml-1 inline-flex translate-y-[3px] gap-0.5">
                {o.outside?.map((c) => (
                  <ManaSymbol key={c} symbol={c} size={16} />
                ))}
                <span className="sr-only">{o.outside?.map((c) => COLOR_NAMES[c]).join(', ')}</span>
              </span>
            )}
          />
          .
        </>
      )
    case 'legality':
      return passed ? (
        <>No banned cards.</>
      ) : (
        <>
          Not allowed in Commander:{' '}
          <Offenders list={offenders} detail={(o) => ` (${o.status?.replace('_', ' ')})`} />.
        </>
      )
  }
}

function Offenders({
  list,
  detail,
}: {
  list: Offender[]
  detail: (o: Offender) => React.ReactNode
}) {
  return (
    <>
      {list.map((o, i) => (
        <span key={o.name}>
          {i > 0 && ', '}
          <strong>{o.name}</strong>
          {detail(o)}
        </span>
      ))}
    </>
  )
}

function PassIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className="mt-0.5 flex-none">
      <circle cx="11" cy="11" r="9.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M6.5 11.5l3 3 6-6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Same language as the not-found notice: a dashed slot, here with an exclamation mark. */
function FailIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className="mt-0.5 flex-none">
      <circle
        cx="11"
        cy="11"
        r="9.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeDasharray="3.5 2.5"
      />
      <path d="M11 6.5v5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="11" cy="15.3" r="1.2" fill="currentColor" />
    </svg>
  )
}
