export type Section = 'main' | 'sideboard' | 'commander'

export interface DeckEntry {
  name: string
  quantity: number
  section: Section
}

const SECTION_HEADERS: Record<string, Section> = {
  deck: 'main',
  main: 'main',
  maindeck: 'main',
  mainboard: 'main',
  sideboard: 'sideboard',
  sb: 'sideboard',
  companion: 'sideboard',
  commander: 'commander',
}

// "4 Lightning Bolt", "4x Lightning Bolt", "SB: 2 Duress", or just "Lightning Bolt"
const LINE_RE = /^(SB:\s*)?(?:(\d+)\s*x?\s+)?(.+)$/i

// Commander markers: TappedOut's "*CMDR*" and Archidekt's "[Commander{top}]" category.
const COMMANDER_MARK_RE = /\*CMDR\*|\[[^\]]*\bcommander\b[^\]]*\]/i
// Archidekt categories: "[Sideboard]" goes to the sideboard; "{noDeck}" (Maybeboard) is not in the deck.
const SIDEBOARD_MARK_RE = /\[[^\]]*\bsideboard\b[^\]]*\]/i
const NOT_IN_DECK_RE = /\[[^\]]*\{noDeck\}[^\]]*\]/i

/**
 * Removes export noise added by Arena, Moxfield, MTGO, Archidekt, etc.:
 * set codes "(M10) 146", bracketed sets or categories "[M10]" / "[Ramp]",
 * Archidekt color tags "^Have,#37d67a^", and markers such as "*F*" or "*CMDR*".
 */
export function cleanCardName(raw: string): string {
  return raw
    .replace(/\s*\[[^\]]*\]/g, '')
    .replace(/\s*\^[^^]*\^/g, '')
    .replace(/(\s+\*[A-Z]+\*)+\s*$/i, '')
    .replace(/\s+\([A-Z0-9]{2,6}\)(\s+[\w-]+)?\s*$/i, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Parses a plain-text decklist into entries.
 * Supports section headers (Deck / Sideboard / Commander), "SB:" prefixes,
 * commander markers ("*CMDR*", "[Commander]"),
 * comments (// and #) and the Arena convention where a blank line separates
 * the main deck from the sideboard. Duplicate lines are merged.
 */
export function parseDecklist(text: string): DeckEntry[] {
  const merged = new Map<string, DeckEntry>()
  let section: Section = 'main'
  let sawMainCard = false
  let blankAfterMain = false

  for (const line of text.split(/\r?\n/)) {
    const raw = line.trim()
    if (!raw) {
      if (section === 'main' && sawMainCard) blankAfterMain = true
      continue
    }
    if (raw.startsWith('//') || raw.startsWith('#')) continue

    const header = SECTION_HEADERS[raw.replace(/:$/, '').toLowerCase()]
    if (header) {
      section = header
      blankAfterMain = false
      continue
    }

    const match = LINE_RE.exec(raw)
    if (!match) continue
    const [, sbPrefix, qty, rest] = match
    if (NOT_IN_DECK_RE.test(rest)) continue
    const commanderMark = COMMANDER_MARK_RE.test(rest)
    const sideboardMark = SIDEBOARD_MARK_RE.test(rest)
    const name = cleanCardName(rest)
    const quantity = qty ? Number(qty) : 1
    if (!name || quantity <= 0) continue

    if (section === 'main' && blankAfterMain) section = 'sideboard'
    const entrySection: Section = commanderMark
      ? 'commander'
      : sbPrefix || sideboardMark
        ? 'sideboard'
        : section
    if (entrySection === 'main') sawMainCard = true

    const key = `${entrySection}:${name.toLowerCase()}`
    const existing = merged.get(key)
    if (existing) existing.quantity += quantity
    else merged.set(key, { name, quantity, section: entrySection })
  }

  return [...merged.values()]
}
