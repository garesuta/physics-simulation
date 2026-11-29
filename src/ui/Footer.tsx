import { formatTimeScale } from '../config'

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
    <footer className="flex h-8 shrink-0 items-center gap-4 border-t border-border bg-surface px-4 text-xs text-text-secondary">
      <span className={`font-mono ${capFlash ? 'text-danger' : ''}`}>
        {objectCount} / {objectCap} objects
      </span>
      <span>{preset}</span>
      <span className="font-mono">{formatTimeScale(timeScale)} speed</span>
    </footer>
  )
}
