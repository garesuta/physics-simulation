import type { ReactNode } from 'react'
import { Atom, Pause, Play, RotateCcw } from 'lucide-react'
import { Button } from './controls'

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
      <span className="text-base font-semibold whitespace-nowrap">Gravity Lab</span>
      <span className="text-[13px] whitespace-nowrap text-text-secondary">Interactive Physics Sandbox</span>
      <div className="mx-auto flex items-center gap-2">
        <Chip>
          <span className={`size-2 rounded-full ${running ? 'bg-success' : 'bg-text-secondary'}`} aria-hidden />
          <span className="text-text-primary">{running ? 'Running' : 'Paused'}</span>
        </Chip>
        <Chip>
          <span className="font-mono text-text-primary">{fps}</span> FPS
        </Chip>
        {/* §14: flashes in the danger colour on a refused spawn or Rain. */}
        <Chip className={capFlash ? 'border-danger text-danger' : undefined}>
          <span className={`font-mono ${capFlash ? '' : 'text-text-primary'}`}>{objectCount}</span> objects
        </Chip>
      </div>
      <Button onClick={onReset}>
        <RotateCcw size={16} aria-hidden />
        Reset
      </Button>
      <Button primary onClick={onTogglePlay}>
        {running ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
        {running ? 'Pause' : 'Play'}
      </Button>
    </header>
  )
}
