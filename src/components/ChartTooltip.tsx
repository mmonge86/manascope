interface Row {
  label: string
  value: string | number
  color?: string
}

export function TooltipBox({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="rounded-[10px] border border-lichen/50 bg-well px-3 py-2 text-sm">
      <p className="mb-1 font-bold">{title}</p>
      {rows.map((r) => (
        <p key={r.label} className="flex items-center gap-2 text-lichen">
          {r.color && (
            <span
              aria-hidden="true"
              className="size-2 rounded-[2px]"
              style={{ background: r.color }}
            />
          )}
          {r.label}
          <span className="ml-auto pl-4 tabular-nums text-bone">{r.value}</span>
        </p>
      ))}
    </div>
  )
}
