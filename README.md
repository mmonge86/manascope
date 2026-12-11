# Manascope

> A **Magic: The Gathering** deck analyzer: mana curve, color balance and draw probabilities from a plain-text decklist.

![CI](https://github.com/mmonge86/manascope/actions/workflows/ci.yml/badge.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![React](https://img.shields.io/badge/React-19-61dafb)

![Manascope analyzing a Boros Burn deck](docs/screenshot.png)

## Features

- **Decklist parser**: reads Arena, MTGO, Moxfield and Archidekt exports (sections, `SB:` prefixes, set codes, foil markers, split cards).
- **Real card data** from the [Scryfall API](https://scryfall.com/docs/api), fetched in batches of 75 with the request delay Scryfall's usage guidelines ask for.
- **Mana curve**, with creatures and other spells shown separately.
- **Color balance**: compares the mana symbols each color demands with the lands that produce it.
- **Opening hand**: hypergeometric distribution of lands in 7 cards, and the chance of hitting every land drop on the play and on the draw.
- **Draw calculator**: the probability of having at least *k* copies of a card by turn *T*.

## Tech stack

| Layer | Tool |
|---|---|
| UI | React 19 + TypeScript (strict) |
| Build | Vite |
| Styling | Tailwind CSS v4 |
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
- **Multiplicative binomial coefficient**, so large factorials never overflow (`60!` ≈ 8·10⁸¹).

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
- [ ] Commander support (100 cards, color identity)
- [ ] Deck price (Scryfall already provides the data)

## License

[MIT](LICENSE)

---

Manascope is unofficial Fan Content permitted under the [Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy). Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. © Wizards of the Coast LLC. Card data and images courtesy of Scryfall.
