import { useEffect, useRef, useState } from 'react'
import { CAP_FLASH_MS, OBJECT_DEFAULTS, SANDBOX_DEFAULTS, WORLD_DEFAULTS, activePreset } from './config'
import { useSimulation, type Tool } from './simulation/useSimulation'
import ControlPanel from './ui/ControlPanel'
import EmptyState from './ui/EmptyState'
import Footer from './ui/Footer'
import Header from './ui/Header'
import Toolbar from './ui/Toolbar'
import { useShortcuts } from './ui/useShortcuts'

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [world, setWorld] = useState(WORLD_DEFAULTS)
  const [object, setObject] = useState(OBJECT_DEFAULTS)
  const [sandbox, setSandbox] = useState(SANDBOX_DEFAULTS)
  const [tool, setTool] = useState<Tool>('select')
  const [running, setRunning] = useState(true)
  const { stats, rain, clear, resetScene } = useSimulation(containerRef, canvasRef, { world, object, sandbox, tool, running })
  const atCap = stats.objectCount >= sandbox.objectCap

  // §14: each capHits increment flashes the count for 1 s; a newer one restarts the timer.
  const [flashedHits, setFlashedHits] = useState(0)
  const capFlash = stats.capHits !== flashedHits
  useEffect(() => {
    const timer = setTimeout(() => setFlashedHits(stats.capHits), CAP_FLASH_MS)
    return () => clearTimeout(timer)
  }, [stats.capHits])

  // §8 / §11.3: defaults first, then the Demo Scene's Objects. The effects correct the rest.
  const reset = () => {
    setWorld(WORLD_DEFAULTS)
    setObject(OBJECT_DEFAULTS)
    setSandbox(SANDBOX_DEFAULTS)
    setRunning(true)
    setTool('select')
    resetScene()
  }

  useShortcuts({ onTool: setTool, onTogglePlay: () => setRunning((r) => !r), onReset: reset })

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Header
        running={running}
        fps={stats.fps}
        objectCount={stats.objectCount}
        capFlash={capFlash}
        onTogglePlay={() => setRunning((r) => !r)}
        onReset={reset}
      />
      {/* §4 mobile: the bottom padding keeps the canvas clear of the peeking drawer handle. */}
      <main className="flex min-h-0 flex-1 max-sm:pb-13">
        <div ref={containerRef} className="relative min-w-0 flex-1 overflow-hidden">
          <canvas ref={canvasRef} className="absolute inset-0 block touch-none" />
          {stats.objectCount === 0 && <EmptyState />}
          <Toolbar tool={tool} onToolChange={setTool} onRain={rain} rainDisabled={atCap} />
        </div>
        <ControlPanel
          world={world}
          onWorldChange={setWorld}
          object={object}
          onObjectChange={setObject}
          sandbox={sandbox}
          onSandboxChange={setSandbox}
          objectCount={stats.objectCount}
          onClear={clear}
          onReset={reset}
        />
      </main>
      <Footer
        objectCount={stats.objectCount}
        objectCap={sandbox.objectCap}
        capFlash={capFlash}
        preset={activePreset(world)}
        timeScale={world.timeScale}
      />
    </div>
  )
}
