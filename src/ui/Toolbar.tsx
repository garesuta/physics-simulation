import { Circle, CloudRain, MousePointer2, RectangleHorizontal, Trash2, Triangle, Zap, type LucideIcon } from 'lucide-react'
import type { Tool } from '../simulation/useSimulation'
import { FOCUS, Tooltip } from './controls'

const TOOLS: [Tool, string, string, LucideIcon][] = [
  ['select', 'Select', 'V', MousePointer2],
  ['circle', 'Circle', 'C', Circle],
  ['rectangle', 'Rectangle', 'B', RectangleHorizontal],
  ['triangle', 'Triangle', 'T', Triangle],
  ['delete', 'Delete', 'D', Trash2],
  ['shockwave', 'Shockwave', 'E', Zap],
]

const BUTTON = `group relative grid size-10 place-items-center rounded-[9px] max-sm:size-9.5 transition-colors duration-150 motion-reduce:transition-none ${FOCUS}`
const IDLE = 'text-text-secondary hover:bg-elevated hover:text-text-primary'

export default function Toolbar({
  tool,
  onToolChange,
  onRain,
  rainDisabled,
}: {
  tool: Tool
  onToolChange: (tool: Tool) => void
  onRain: () => void
  rainDisabled: boolean
}) {
  return (
    // §4: vertical at the left-centre; horizontal at the bottom-centre on mobile.
    <div className="absolute top-1/2 left-3 flex -translate-y-1/2 flex-col gap-1 rounded-ui border border-border bg-surface p-1.5 max-sm:top-auto max-sm:bottom-3 max-sm:left-1/2 max-sm:-translate-x-1/2 max-sm:translate-y-0 max-sm:flex-row">
      {TOOLS.map(([id, name, key, Icon]) => (
        <button
          key={id}
          type="button"
          aria-label={name}
          aria-keyshortcuts={key}
          aria-pressed={tool === id}
          onClick={() => onToolChange(id)}
          className={`${BUTTON} ${
            tool === id
              ? 'bg-primary/20 text-primary shadow-[0_0_14px_rgba(139,92,246,0.35)] ring-1 ring-primary/60 ring-inset'
              : IDLE
          }`}
        >
          <Icon size={18} aria-hidden />
          <Tooltip>
            {name}
            <kbd className="font-mono text-text-secondary">{key}</kbd>
          </Tooltip>
        </button>
      ))}
      <div className="mx-1.5 my-1 h-px bg-border max-sm:mx-1 max-sm:my-1.5 max-sm:h-auto max-sm:w-px" aria-hidden />
      {/* §11.5: a one-shot action, no active state, no shortcut. §7: disabled at the cap. */}
      <button
        type="button"
        aria-label={rainDisabled ? 'Rain: Object cap reached' : 'Rain'}
        disabled={rainDisabled}
        onClick={onRain}
        className={`${BUTTON} ${IDLE} disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-text-secondary`}
      >
        <CloudRain size={18} aria-hidden />
        <Tooltip>{rainDisabled ? 'Object cap reached' : 'Rain'}</Tooltip>
      </button>
    </div>
  )
}
