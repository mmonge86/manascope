import type { ReactNode } from 'react'

/** A zone printed on the playmat: an outline whose name interrupts the line. */
export function Zone({
  title,
  note,
  children,
  className = '',
}: {
  title: string
  note?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`playmat-zone ${className}`}>
      <h2 className="playmat-zone-title">{title}</h2>
      {note && <p className="mb-4 max-w-[56ch] text-sm text-lichen">{note}</p>}
      {children}
    </section>
  )
}

export function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-lichen">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-[2px]"
            style={{ background: i.color }}
          />
          {i.label}
        </li>
      ))}
    </ul>
  )
}
