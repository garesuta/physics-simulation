import { useRef, useState } from 'react'
import { useSimulation, type Tool } from './simulation/useSimulation'
import Header from './ui/Header'
import Toolbar from './ui/Toolbar'

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [tool, setTool] = useState<Tool>('select')
  useSimulation(containerRef, canvasRef, { tool })

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Header />
      <main className="flex min-h-0 flex-1">
        <div ref={containerRef} className="relative min-w-0 flex-1 overflow-hidden">
          <canvas ref={canvasRef} className="absolute inset-0 block touch-none" />
          <Toolbar tool={tool} onToolChange={setTool} />
        </div>
        <aside className="w-80 shrink-0 border-l border-border bg-surface" />
      </main>
      <footer className="h-8 shrink-0 border-t border-border bg-surface" />
    </div>
  )
}
