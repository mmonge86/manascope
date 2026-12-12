import type { ReactNode } from 'react'

/** An empty card slot with a question mark: something the deck asked for isn't there. */
function EmptySlotIcon() {
  return (
    <svg width="30" height="40" viewBox="0 0 30 40" aria-hidden="true" className="flex-none">
      <rect
        x="1.5"
        y="1.5"
        width="27"
        height="37"
        rx="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <path
        d="M11 15a4 4 0 1 1 5.5 3.7c-1 .5-1.5 1.3-1.5 2.3v1"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="15" cy="27" r="1.4" fill="currentColor" />
    </svg>
  )
}

/** A notice drawn as a dashed card slot on the playmat. `alert` interrupts; `status` waits. */
export function Notice({ role, children }: { role: 'alert' | 'status'; children: ReactNode }) {
  return (
    <div
      role={role}
      className="flex items-center gap-4 rounded-xl border-[1.5px] border-dashed border-bone/55 px-4.5 py-3.5"
    >
      <EmptySlotIcon />
      <p>{children}</p>
    </div>
  )
}
