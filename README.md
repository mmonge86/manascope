# Manascope

> A **Magic: The Gathering** deck analyzer: mana curve, color balance and draw probabilities from a plain-text decklist.

![CI](https://github.com/mmonge86/manascope/actions/workflows/ci.yml/badge.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![React](https://img.shields.io/badge/React-19-61dafb)

![Manascope analyzing a Boros Burn deck](docs/screenshot.png)

## Features

- **Decklist parser**: reads Arena, MTGO, Moxfield and Archidekt exports (sections, `SB:` prefixes, set codes, foil markers, Archidekt categories, split cards).
- **Commander**: finds the commander (a `Commander` section, `*CMDR*` or Archidekt's `[Commander]` tag, or MTGO's lone sideboard card) and checks the deck against the format: 100 cards, one or two commanders that can lead, singleton (basics and "any number of" cards excepted), color identity and the banned list. Every rule that fails names the cards to fix.
- **Real card data** from the [Scryfall API](https://scryfall.com/docs/api), fetched in batches of 75 with the request delay Scryfall's usage guidelines ask for.
- **Mana curve**, with creatures and other spells shown separately.
- **Color balance**: compares the mana symbols each color demands with the lands that produce it. In Commander a land only counts for the colors in the commander's identity, since any other color it makes comes out colorless.
- **Opening hand**: hypergeometric distribution of lands in 7 cards, and the chance of hitting every land drop on the play and on the draw. For Commander the odds run on the 99-card library, and the draw calculator starts on the draw, since in multiplayer nobody skips their first draw.
- **Draw calculator**: the probability of having at least *k* copies of a card by turn *T*.
- **The deck in stacks**: overlapping stacks of real card images by type. Hover or tab to a card to lift it out.

## Tech stack

| Layer | Tool |
|---|---|
| UI | React 19 + TypeScript (strict) |
| Build | Vite |
| Styling | Tailwind CSS v4 (`@theme` tokens), self-hosted fonts via Fontsource |
| Server state | TanStack Query |
| Charts | Recharts |
| Tests | Vitest |
| README screenshot | Playwright (reproducible script) |
| Lint / format | oxlint + Prettier |
| CI | GitHub Actions |

## Architecture

```
src/
├── lib/                  # Pure logic, no React: fully unit-testable
│   ├── decklist.ts       # text → DeckEntry[]
│   ├── scryfall.ts       # batched HTTP client + alias resolution
│   ├── stats.ts          # curve, card types, color demand vs. supply
│   ├── commander.ts      # Commander deck-building rules and color identity
│   └── hypergeometric.ts # combinatorics and probabilities
├── hooks/
│   └── useDeckAnalysis.ts  # wires parser + Scryfall + stats through TanStack Query
└── components/           # presentation only
```

### Design decisions

- **Logic is kept apart from the UI.** Everything that can be computed lives in `src/lib` as pure functions, and components only render data. That keeps the tests fast and free of any DOM.
- **`/cards/collection` instead of `/cards/named`.** A 60-card deck has about 25 unique cards, so one POST request replaces 25 GETs.
- **Alias resolution.** Scryfall returns the canonical name (`Fire // Ice`) even when you ask for a single face (`Fire`). Each card is indexed under every name it can go by, so it maps back to the original decklist line.
- **The query key is the sorted set of card names.** Changing quantities or line order doesn't hit the API again (`staleTime: Infinity`, since card data doesn't change).
- **Injectable `fetch`.** `fetchCollection(names, fetchImpl)` lets the HTTP client be tested without global mocks.
- **Commander rules come from card data, not lists.** Whether a card can lead, how many copies are allowed ("A deck can have any number of cards named…", Seven Dwarves' seven) and its legality are read from Scryfall's oracle text and `legalities`, so new cards work without updating the app. Partner pairings aren't checked yet: two commanders are accepted if both can lead.
- **Multiplicative binomial coefficient**, so large factorials never overflow (`60!` ≈ 8·10⁸¹).

### Visual direction

A deck laid out on a playmat. Each section is a zone printed on the mat: an outline whose name interrupts the line. Text and the main button are card stock.

| Token | Hex | Role |
|---|---|---|
| felt | `#1D3B32` | The playmat: page and zone background |
| well | `#142C25` | Inputs and bar tracks, pressed into the felt |
| bone | `#ECE4CF` | Card stock: text, the primary button, the focus ring |
| lichen | `#8DAA9B` | Printed zone outlines and secondary text |
| aether | `#9277F2` | Chart series one: creatures, mana demand |
| brass | `#B08614` | Chart series two: other spells, land sources |

- **Type.** Grenze, a Roman with blackletter bones, carries the wordmark, zone and stack names, and the big numbers. It reads as fantasy without borrowing a card frame's lettering. Atkinson Hyperlegible Next carries decklists, tables and controls: it keeps 1, I and l (and 0 and O) apart, and its tabular figures line up the counts.
- **The signature element is the stacks.** The deck is shown as overlapping stacks of real card images, one per card type, with only the name bar of each card showing. A card lifts out with a slight turn on hover or keyboard focus. The cards are dealt once when a deck is analyzed. Everything else stays quiet.
- **Chart colors stay clear of mana.** The previous orange series sat 17 OKLab units from red mana, right where the color balance shows them side by side. Aether and brass come from hues mana doesn't use: each is at least 19 units from every mana color. Both pass the `dataviz` checks on felt (contrast 3.6:1 each, color-blind separation 29), and every meter is also labelled with its value.
- **Structure without cards.** No grey boxes or shadows: zones are outlines, the headline numbers are one ruled strip, and radii follow the hierarchy (zones 18 px, controls 10 px, cards 7 px, bars 4 px). Notices are a dashed empty card slot with its own icon.
- **Fan Content, not imitation.** No Magic logo, no Beleren, no copied card frames. Mana symbols and card images come from Scryfall.
- **Motion and focus.** The deal and the lift answer the user's action. `prefers-reduced-motion` turns them off, and keyboard focus is a 2.5 px bone ring.

## Development

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest
npm run typecheck
npm run lint
npm run screenshot # regenerates docs/screenshot.png (needs npm run dev and Chrome)
```

## Roadmap

- [ ] Share a deck via URL
- [ ] Opening-hand simulator (London mulligan)
- [x] Commander support (100 cards, color identity, singleton, banned list)
- [ ] Deck price (Scryfall already provides the data)

## License

[MIT](LICENSE)

---

Manascope is unofficial Fan Content permitted under the [Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy). Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. © Wizards of the Coast LLC. Card data and images courtesy of Scryfall.
