interface Row {
  label: string
  value: string | number
  color?: string
}

export function TooltipBox({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-semibold text-neutral-100">{title}</p>
      {rows.map((r) => (
        <p key={r.label} className="flex items-center gap-2 text-[var(--text-secondary)]">
          {r.color && <span className="size-2 rounded-sm" style={{ background: r.color }} />}
          {r.label}
          <span className="ml-auto pl-3 font-medium tabular-nums text-neutral-100">{r.value}</span>
        </p>
      ))}
    </div>
  )
}
