import { useRef, useState } from 'react'
import { OBJECT_DEFAULTS, WORLD_DEFAULTS } from './config'
import { useSimulation, type Tool } from './simulation/useSimulation'
import ControlPanel from './ui/ControlPanel'
import Footer from './ui/Footer'
import Header from './ui/Header'
import Toolbar from './ui/Toolbar'

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [world, setWorld] = useState(WORLD_DEFAULTS)
  const [object, setObject] = useState(OBJECT_DEFAULTS)
  const [tool, setTool] = useState<Tool>('select')
  useSimulation(containerRef, canvasRef, { world, object, tool })

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Header />
      <main className="flex min-h-0 flex-1">
        <div ref={containerRef} className="relative min-w-0 flex-1 overflow-hidden">
          <canvas ref={canvasRef} className="absolute inset-0 block touch-none" />
          <Toolbar tool={tool} onToolChange={setTool} />
        </div>
        <ControlPanel world={world} onWorldChange={setWorld} object={object} onObjectChange={setObject} />
      </main>
      <Footer timeScale={world.timeScale} />
    </div>
  )
}
