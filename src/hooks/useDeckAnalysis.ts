import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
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
    const resolved: ResolvedEntry[] = []
    const missing: DeckEntry[] = []
    for (const entry of entries) {
      const card = query.data.cards.get(normalizeName(entry.name))
      if (card) resolved.push({ ...entry, card })
      else missing.push(entry)
    }
    return { resolved, missing, stats: computeStats(resolved) }
  }, [entries, query.data])

  return { ...query, analysis }
}
