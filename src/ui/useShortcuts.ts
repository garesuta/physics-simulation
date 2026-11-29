import { useEffect, useEffectEvent } from 'react'
import type { Tool } from '../simulation/useSimulation'

// §7. Rain and Clear have no shortcut.
const TOOL_KEYS: Record<string, Tool> = {
  v: 'select',
  c: 'circle',
  b: 'rectangle',
  t: 'triangle',
  d: 'delete',
  e: 'shockwave',
  escape: 'select',
}

export function useShortcuts({
  onTool,
  onTogglePlay,
  onReset,
}: {
  onTool: (tool: Tool) => void
  onTogglePlay: () => void
  onReset: () => void
}) {
  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    // Leave browser shortcuts alone (Ctrl+R still reloads); held keys don't repeat actions
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
    const target = e.target as HTMLElement
    // §7: never steal keys from editable fields
    if (target.closest?.('input, textarea, select') || target.isContentEditable) return
    if (e.key === ' ') {
      // §7: Space on a button already activates it, so don't double-fire
      if (target.closest?.('button, [role=radio]')) return
      e.preventDefault()
      onTogglePlay()
      return
    }
    const key = e.key.toLowerCase()
    if (key === 'r') onReset()
    else if (key in TOOL_KEYS) onTool(TOOL_KEYS[key])
  })

  useEffect(() => {
    const listener = (e: KeyboardEvent) => onKeyDown(e)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
}
