import { formatTimeScale } from '../config'

export default function Footer({ preset, timeScale }: { preset: string; timeScale: number }) {
  return (
    <footer className="flex h-8 shrink-0 items-center gap-4 border-t border-border bg-surface px-4 text-xs text-text-secondary max-sm:hidden">
      <span>{preset}</span>
      <span className="font-mono">{formatTimeScale(timeScale)} speed</span>
    </footer>
  )
}
