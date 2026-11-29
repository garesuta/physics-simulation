import { Circle, MousePointer2, RectangleHorizontal, Triangle, type LucideIcon } from 'lucide-react'
import type { Tool } from '../simulation/useSimulation'
import { Tooltip } from './controls'

const TOOLS: [Tool, string, string, LucideIcon][] = [
  ['select', 'Select', 'V', MousePointer2],
  ['circle', 'Circle', 'C', Circle],
  ['rectangle', 'Rectangle', 'B', RectangleHorizontal],
  ['triangle', 'Triangle', 'T', Triangle],
]

export default function Toolbar({ tool, onToolChange }: { tool: Tool; onToolChange: (tool: Tool) => void }) {
  return (
    <div className="absolute top-1/2 left-3 flex -translate-y-1/2 flex-col gap-1 rounded-ui border border-border bg-surface p-1.5">
      {TOOLS.map(([id, name, key, Icon]) => (
        <button
          key={id}
          type="button"
          aria-label={name}
          aria-keyshortcuts={key}
          aria-pressed={tool === id}
          onClick={() => onToolChange(id)}
          className={`group relative grid size-10 place-items-center rounded-[9px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary motion-reduce:transition-none ${
            tool === id
              ? 'bg-primary/20 text-primary shadow-[0_0_14px_rgba(139,92,246,0.35)] ring-1 ring-primary/60 ring-inset'
              : 'text-text-secondary hover:bg-elevated hover:text-text-primary'
          }`}
        >
          <Icon size={18} aria-hidden />
          <Tooltip>
            {name}
            <kbd className="font-mono text-text-secondary">{key}</kbd>
          </Tooltip>
        </button>
      ))}
    </div>
  )
}
