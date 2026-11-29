import { useRef } from 'react'
import { useSimulation } from './simulation/useSimulation'
import Header from './ui/Header'

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useSimulation(containerRef, canvasRef)

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Header />
      <main className="flex min-h-0 flex-1">
        <div ref={containerRef} className="relative min-w-0 flex-1 overflow-hidden">
          <canvas ref={canvasRef} className="absolute inset-0 block" />
        </div>
        <aside className="w-80 shrink-0 border-l border-border bg-surface" />
      </main>
      <footer className="h-8 shrink-0 border-t border-border bg-surface" />
    </div>
  )
}
