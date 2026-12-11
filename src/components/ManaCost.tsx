/** Renders "{2}{R}{W/P}" with Scryfall's official symbol SVGs. */
export function ManaCost({ cost, size = 14 }: { cost: string; size?: number }) {
  const symbols = [...cost.matchAll(/\{([^}]+)\}/g)].map((m) => m[1])
  return (
    <span className="inline-flex items-center gap-0.5">
      {symbols.map((s, i) => (
        <ManaSymbol key={i} symbol={s} size={size} />
      ))}
    </span>
  )
}

export function ManaSymbol({ symbol, size = 14 }: { symbol: string; size?: number }) {
  return (
    <img
      src={`https://svgs.scryfall.io/card-symbols/${symbol.replace('/', '')}.svg`}
      alt={`{${symbol}}`}
      width={size}
      height={size}
      className="inline-block"
      loading="lazy"
    />
  )
}
