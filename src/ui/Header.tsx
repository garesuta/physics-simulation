import type { ReactNode } from 'react'
import { Atom, Pause, Play, RotateCcw } from 'lucide-react'
import { Button } from './controls'

const ICON_ONLY = 'max-sm:w-9 max-sm:px-0'

function Chip({ children, className = 'border-border text-text-secondary' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`flex h-7 items-center gap-2 rounded-full border bg-background px-3 text-xs whitespace-nowrap ${className}`}>
      {children}
    </span>
  )
}

export default function Header({
  running,
  fps,
  objectCount,
  capFlash,
  onTogglePlay,
  onReset,
}: {
  running: boolean
  fps: number
  objectCount: number
  capFlash: boolean
  onTogglePlay: () => void
  onReset: () => void
}) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface px-4">
      <div className="grid size-8 place-items-center rounded-[9px] bg-primary/20 text-primary ring-1 ring-primary/50 ring-inset">
        <Atom size={18} aria-hidden />
      </div>
      {/* §4: the subtitle hides on tablet; the name and chip labels on mobile (kept for screen readers). */}
      <span className="text-base font-semibold whitespace-nowrap max-sm:hidden">Gravity Lab</span>
      <span className="text-[13px] whitespace-nowrap text-text-secondary max-lg:hidden">Interactive Physics Sandbox</span>
      <div className="mx-auto flex items-center gap-2">
        <Chip>
          <span className={`size-2 rounded-full ${running ? 'bg-success' : 'bg-text-secondary'}`} aria-hidden />
          <span className="text-text-primary max-sm:sr-only">{running ? 'Running' : 'Paused'}</span>
        </Chip>
        <Chip>
          <span className="font-mono text-text-primary">{fps}</span> <span className="max-sm:sr-only">FPS</span>
        </Chip>
        {/* §14: flashes in the danger colour on a refused spawn or Rain. */}
        <Chip className={capFlash ? 'border-danger text-danger' : undefined}>
          <span className={`font-mono ${capFlash ? '' : 'text-text-primary'}`}>{objectCount}</span> <span className="max-sm:sr-only">objects</span>
        </Chip>
      </div>
      {/* §4 / §16: icon-only on mobile, so each keeps an aria-label. */}
      <Button aria-label="Reset" onClick={onReset} className={ICON_ONLY}>
        <RotateCcw size={16} aria-hidden />
        <span className="max-sm:hidden">Reset</span>
      </Button>
      <Button primary aria-label={running ? 'Pause' : 'Play'} onClick={onTogglePlay} className={ICON_ONLY}>
        {running ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
        <span className="max-sm:hidden">{running ? 'Pause' : 'Play'}</span>
      </Button>
    </header>
  )
}
