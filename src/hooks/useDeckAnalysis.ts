import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { checkCommander, inferCommander } from '../lib/commander'
import type { DeckEntry } from '../lib/decklist'
import { fetchCollection, normalizeName } from '../lib/scryfall'
import { computeStats, type ResolvedEntry } from '../lib/stats'

export function useDeckAnalysis(entries: DeckEntry[]) {
  const names = useMemo(
    () => [...new Set(entries.map((e) => normalizeName(e.name)))].sort(),
    [entries],
  )

  const query = useQuery({
    queryKey: ['collection', names],
    queryFn: () => fetchCollection(names),
    enabled: names.length > 0,
    staleTime: Infinity,
  })

  const analysis = useMemo(() => {
    if (!query.data) return null
    const found: ResolvedEntry[] = []
    const missing: DeckEntry[] = []
    for (const entry of entries) {
      const card = query.data.cards.get(normalizeName(entry.name))
      if (card) found.push({ ...entry, card })
      else missing.push(entry)
    }
    // Card data is needed to spot a commander exported into the sideboard (MTGO).
    const resolved = inferCommander(found)
    const commander = checkCommander(resolved)
    return { resolved, missing, commander, stats: computeStats(resolved, commander?.identity) }
  }, [entries, query.data])

  return { ...query, analysis }
}
