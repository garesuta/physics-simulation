import { useRef, useState } from 'react'
import { OBJECT_DEFAULTS, WORLD_DEFAULTS, activePreset } from './config'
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
  const [tool, setTool] = useState<Tool>('select')
  const [running, setRunning] = useState(true)
  const { stats, rain, clear, resetScene } = useSimulation(containerRef, canvasRef, { world, object, tool, running })

  // §8 / §11.3: defaults first, then the Demo Scene's Objects. The effects correct the rest.
  const reset = () => {
    setWorld(WORLD_DEFAULTS)
    setObject(OBJECT_DEFAULTS)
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
        onTogglePlay={() => setRunning((r) => !r)}
        onReset={reset}
      />
      <main className="flex min-h-0 flex-1">
        <div ref={containerRef} className="relative min-w-0 flex-1 overflow-hidden">
          <canvas ref={canvasRef} className="absolute inset-0 block touch-none" />
          {stats.objectCount === 0 && <EmptyState />}
          <Toolbar tool={tool} onToolChange={setTool} onRain={rain} />
        </div>
        <ControlPanel
          world={world}
          onWorldChange={setWorld}
          object={object}
          onObjectChange={setObject}
          objectCount={stats.objectCount}
          onClear={clear}
          onReset={reset}
        />
      </main>
      <Footer preset={activePreset(world)} timeScale={world.timeScale} />
    </div>
  )
}
