import type { ReactNode } from 'react'

/** Shows to the right of its `group relative` parent on hover and keyboard focus; never on (hover: none) devices. */
export function Tooltip({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-full ml-3 hidden -translate-y-1/2 items-center gap-2 rounded-lg border border-border bg-elevated px-2 py-1 text-xs whitespace-nowrap text-text-primary group-hover:flex [@media(hover:hover)]:group-focus-visible:flex"
    >
      {children}
    </span>
  )
}
