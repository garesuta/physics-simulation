import { formatTimeScale } from '../config'

const HINTS = [
  ['V', 'select'],
  ['C B T', 'shapes'],
  ['D', 'delete'],
  ['E', 'shockwave'],
  ['Space', 'pause'],
  ['R', 'reset'],
]

export default function Footer({
  objectCount,
  objectCap,
  capFlash,
  preset,
  timeScale,
}: {
  objectCount: number
  objectCap: number
  capFlash: boolean
  preset: string
  timeScale: number
}) {
  return (
    <footer className="flex h-8 shrink-0 items-center gap-4 border-t border-border bg-surface px-4 text-xs text-text-secondary max-sm:hidden">
      <span className={`font-mono ${capFlash ? 'text-danger' : ''}`}>
        {objectCount} / {objectCap} objects
      </span>
      <span>{preset}</span>
      <span className="font-mono">{formatTimeScale(timeScale)} speed</span>
      {/* §4: keyboard hints, desktop only */}
      <span className="ml-auto flex items-center gap-3 max-lg:hidden">
        {HINTS.map(([keys, label]) => (
          <span key={label}>
            <kbd className="rounded border border-border bg-elevated px-1 font-mono text-text-primary">{keys}</kbd> {label}
          </span>
        ))}
      </span>
    </footer>
  )
}
