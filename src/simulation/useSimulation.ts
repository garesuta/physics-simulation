import { useEffect, type RefObject } from 'react'
import { Body, Composite, Engine } from 'matter-js'
import {
  ESCAPE_MARGIN,
  ESCAPE_NET_MS,
  MAX_ANGULAR_SPEED,
  MAX_SPEED,
  MAX_STEPS_PER_FRAME,
  PLATFORMS_ON,
  RESIZE_SLACK,
  STEP_MS,
} from '../config'
import { draw } from './render'
import { clampObjects, createDemoScene, setBoundaries, syncPlatforms, wakeObjects } from './world'

function clampSpeeds(bodies: Body[]) {
  for (const body of bodies) {
    if (body.label !== 'object') continue
    if (Body.getSpeed(body) > MAX_SPEED) Body.setSpeed(body, MAX_SPEED)
    const av = Body.getAngularVelocity(body)
    if (Math.abs(av) > MAX_ANGULAR_SPEED) Body.setAngularVelocity(body, Math.sign(av) * MAX_ANGULAR_SPEED)
  }
}

export function useSimulation(
  containerRef: RefObject<HTMLDivElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
) {
  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!container || !canvas || !ctx) return

    const engine = Engine.create({ enableSleeping: true })
    const world = engine.world
    let w = 0
    let h = 0
    let dpr = 1

    // §9.4
    const resize = () => {
      w = container.clientWidth
      h = container.clientHeight
      dpr = Math.min(window.devicePixelRatio, 2)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      setBoundaries(world, w, h)
      syncPlatforms(world, w, h, PLATFORMS_ON)
      clampObjects(world, w, h, RESIZE_SLACK)
      // Moved Boundaries and Platforms don't wake Objects sleeping on the old ones.
      wakeObjects(world)
    }

    resize()
    Composite.add(world, createDemoScene(w, h))
    const observer = new ResizeObserver(resize)
    observer.observe(container)

    // §9.2
    let last = performance.now()
    let lastNet = last
    let acc = 0
    let raf = 0
    const frame = (now: number) => {
      acc += now - last
      last = now
      let steps = 0
      while (acc >= STEP_MS && steps < MAX_STEPS_PER_FRAME) {
        const n = Math.ceil(2 * engine.timing.timeScale)
        for (let i = 0; i < n; i++) Engine.update(engine, STEP_MS / n)
        clampSpeeds(world.bodies)
        acc -= STEP_MS
        steps++
      }
      if (acc >= STEP_MS) acc = 0 // step cap hit: drop the backlog
      if (now - lastNet >= ESCAPE_NET_MS) {
        lastNet = now
        clampObjects(world, w, h, ESCAPE_MARGIN)
      }
      draw(ctx, world.bodies, w, h, dpr)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    // §9.7
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      Engine.clear(engine)
    }
  }, [containerRef, canvasRef])
}
