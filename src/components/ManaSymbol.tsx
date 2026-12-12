/** A mana symbol from Scryfall's official SVG set, e.g. "R", "2/W" or "G/P". */
export function ManaSymbol({ symbol, size = 20 }: { symbol: string; size?: number }) {
  return (
    <img
      src={`https://svgs.scryfall.io/card-symbols/${symbol.replace('/', '')}.svg`}
      alt=""
      width={size}
      height={size}
      className="inline-block"
      loading="lazy"
    />
  )
}
