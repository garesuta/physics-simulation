import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { Body, Composite, Engine, Events, Mouse, MouseConstraint, Query, Vector } from 'matter-js'
import {
  DRAG_MAX_REACH,
  DRAG_STIFFNESS,
  ESCAPE_MARGIN,
  ESCAPE_NET_MS,
  MAX_ANGULAR_SPEED,
  RAIN_COUNT,
  MAX_SPEED,
  MAX_STEPS_PER_FRAME,
  OBJECT_CATEGORY,
  OBJECT_COLOURS,
  PARTICLE_MAX_BURSTS,
  PARTICLE_MIN_SPEED,
  RESIZE_SLACK,
  STATS_MS,
  STEP_MS,
  SUBSTEPS_PER_TIME_SCALE,
  type ObjectSettings,
  type SandboxSettings,
  type WorldSettings,
} from '../config'
import { burstParticles, createParticlePool, fireShockwave, pruneRings, type Ring } from './effects'
import { draw, drawParticles, drawShockwaves } from './render'
import {
  DEMO_SCENE,
  clampObjects,
  countObjects,
  createDemoScene,
  createObject,
  createRain,
  removeObjects,
  setBoundaries,
  syncPlatforms,
  wakeObjects,
  type Shape,
} from './world'

export type Tool = 'select' | 'delete' | 'shockwave' | Shape

// Matter's Mouse keeps its canvas listeners on itself, undeclared in the typings (§9.6).
type MouseHandlers = Record<'mousemove' | 'mousedown' | 'mouseup' | 'mousewheel', EventListener>

function clampSpeeds(bodies: Body[]) {
  for (const body of bodies) {
    if (body.label !== 'object') continue
    if (Body.getSpeed(body) > MAX_SPEED) Body.setSpeed(body, MAX_SPEED)
    const av = Body.getAngularVelocity(body)
    if (Math.abs(av) > MAX_ANGULAR_SPEED) Body.setAngularVelocity(body, Math.sign(av) * MAX_ANGULAR_SPEED)
  }
}

// §14: counts a refused spawn or Rain.
const countCapHit = <T extends { capHits: number }>(stats: T) => ({ ...stats, capHits: stats.capHits + 1 })

// Every Object's restitution and frictionAir are the World Settings' (§5).
function applyWorldSettings(body: Body, { bounciness, airResistance }: WorldSettings) {
  body.restitution = bounciness
  body.frictionAir = airResistance
}

export function useSimulation(
  containerRef: RefObject<HTMLDivElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  {
    world: worldSettings,
    object,
    sandbox,
    tool,
    running,
  }: { world: WorldSettings; object: ObjectSettings; sandbox: SandboxSettings; tool: Tool; running: boolean },
) {
  const worldRef = useRef(worldSettings)
  const objectRef = useRef(object)
  const sandboxRef = useRef(sandbox)
  const toolRef = useRef(tool)
  const runningRef = useRef(running)
  const engineRef = useRef<Engine | null>(null)
  const mcRef = useRef<MouseConstraint | null>(null)
  const sizeRef = useRef({ w: 0, h: 0 })
  // §16: read live; the Shockwave ring and collision particles consult it. Physics never does.
  const reducedMotionRef = useRef(false)
  // Seeded with the target rate and the Demo Scene so the first 250 ms don't flash the empty state.
  const [stats, setStats] = useState({ fps: Math.round(1000 / STEP_MS), objectCount: DEMO_SCENE.length, capHits: 0 })

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!container || !canvas || !ctx) return

    const engine = Engine.create({ enableSleeping: true })
    const world = engine.world
    engineRef.current = engine
    let w = 0
    let h = 0
    let dpr = 1
    const rings: Ring[] = [] // §11.4

    // §9.5
    const mouse = Mouse.create(canvas)
    const handlers = mouse as unknown as MouseHandlers
    canvas.removeEventListener('wheel', handlers.mousewheel)
    const mc = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: DRAG_STIFFNESS, render: { visible: false } },
    })
    Composite.add(world, mc)
    mcRef.current = mc
    // §9.5: MouseConstraint aims at the pointer each step (its own beforeUpdate runs first); cap that reach.
    const dragTarget = { x: 0, y: 0 }
    Events.on(engine, 'beforeUpdate', () => {
      const held = mc.constraint.bodyB
      if (!held || !mc.constraint.pointB) return
      const ax = held.position.x + mc.constraint.pointB.x
      const ay = held.position.y + mc.constraint.pointB.y
      const dx = mouse.position.x - ax
      const dy = mouse.position.y - ay
      const d = Math.hypot(dx, dy)
      if (d <= DRAG_MAX_REACH) return
      dragTarget.x = ax + (dx * DRAG_MAX_REACH) / d
      dragTarget.y = ay + (dy * DRAG_MAX_REACH) / d
      mc.constraint.pointA = dragTarget
    })
    // Matter misses a release outside the canvas and has no touchcancel.
    const release = () => {
      mouse.button = -1
    }
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotionRef.current = motionQuery.matches
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches
    }
    motionQuery.addEventListener('change', onMotionChange)

    // §7: canvas pointer-down by Tool. The Select Tool is left to the MouseConstraint.
    const onPointerDown = (e: PointerEvent) => {
      const tool = toolRef.current
      if (tool === 'select' || e.button !== 0) return
      const rect = canvas.getBoundingClientRect()
      // §11.6: remove the topmost Object under the pointer (drawn last = topmost); Platforms and Boundaries are ignored.
      if (tool === 'delete') {
        const point = { x: e.clientX - rect.left, y: e.clientY - rect.top }
        const hit = Query.point(world.bodies.filter((b) => b.label === 'object'), point).pop()
        if (hit) Composite.remove(world, hit)
        return
      }
      if (tool === 'shockwave') {
        const r = sandboxRef.current.shockwaveRadius
        fireShockwave(world, rings, e.clientX - rect.left, e.clientY - rect.top, r, performance.now())
        return
      }
      // §7: refused at the cap.
      if (countObjects(world) >= sandboxRef.current.objectCap) {
        setStats(countCapHit)
        return
      }
      // §10: shape Tools spawn at the pointer, clamped inside the world.
      const { size, density, colour } = objectRef.current
      const r = size / 2
      const x = Math.min(Math.max(e.clientX - rect.left, r), w - r)
      const y = Math.min(Math.max(e.clientY - rect.top, r), h - r)
      const fill = colour === 'random' ? OBJECT_COLOURS[Math.floor(Math.random() * OBJECT_COLOURS.length)] : colour
      Composite.add(world, createObject(tool, x, y, size, density, fill, worldRef.current))
    }
    canvas.addEventListener('pointerdown', onPointerDown)

    // §9.4
    const resize = () => {
      w = container.clientWidth
      h = container.clientHeight
      dpr = Math.min(window.devicePixelRatio, 2)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      mouse.pixelRatio = dpr
      sizeRef.current.w = w
      sizeRef.current.h = h
      setBoundaries(world, w, h)
      syncPlatforms(world, w, h, sandboxRef.current.platforms)
      clampObjects(world, w, h, RESIZE_SLACK)
      // Moved Boundaries and Platforms don't wake Objects sleeping on the old ones.
      wakeObjects(world)
    }

    resize()
    Composite.add(world, createDemoScene(w, h, worldRef.current))
    const observer = new ResizeObserver(resize)
    observer.observe(container)

    // §15: the Events.off(engine) cleanup removes this listener.
    const particles = createParticlePool()
    let bursts = 0 // this frame's
    let frameNow = 0 // bursts share the frame's clock so drawParticles never sees a negative age
    Events.on(engine, 'collisionStart', (event) => {
      if (reducedMotionRef.current) return
      for (const pair of event.pairs) {
        if (bursts >= PARTICLE_MAX_BURSTS) return
        const { parentA, parentB, normal, supports } = pair.collision
        const speed = Math.abs(Vector.dot(Vector.sub(Body.getVelocity(parentA), Body.getVelocity(parentB)), normal))
        if (speed < PARTICLE_MIN_SPEED) continue
        // A Platform or Boundary takes the colour of the Object that hit it. Matter gives them a fillStyle too, so go by label.
        const a = parentA.label === 'object' ? parentA.render.fillStyle : undefined
        const b = parentB.label === 'object' ? parentB.render.fillStyle : undefined
        const first = a ?? b
        if (!first) continue
        // supports[0] is a live vertex in the reused pair: copy its coordinates now.
        burstParticles(particles, supports[0].x, supports[0].y, speed, first, b ?? first, frameNow)
        bursts++
      }
    })

    // §9.2
    let last = performance.now()
    let lastNet = last
    let acc = 0
    let raf = 0
    let cursor = ''
    let frames = 0
    let lastStats = last
    const frame = (now: number) => {
      acc += now - last
      last = now
      bursts = 0
      frameNow = now
      if (!runningRef.current) acc = 0 // §9.2 paused: no steps; drawing continues
      let steps = 0
      while (acc >= STEP_MS && steps < MAX_STEPS_PER_FRAME) {
        const n = Math.ceil(SUBSTEPS_PER_TIME_SCALE * engine.timing.timeScale)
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
      pruneRings(rings, now)
      drawShockwaves(ctx, rings, now, reducedMotionRef.current)
      drawParticles(ctx, particles, now)
      const next = toolRef.current !== 'select' ? 'crosshair' : (mc.body as Body | null) ? 'grabbing' : 'grab'
      if (next !== cursor) {
        cursor = next
        canvas.style.cursor = next
      }
      // §14
      frames++
      if (now - lastStats >= STATS_MS) {
        let objectCount = 0
        for (const body of world.bodies) if (body.label === 'object') objectCount++
        const fps = Math.round((frames * 1000) / (now - lastStats))
        setStats((s) => ({ ...s, fps, objectCount }))
        frames = 0
        lastStats = now
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    // §9.7
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      canvas.removeEventListener('mousemove', handlers.mousemove)
      canvas.removeEventListener('touchmove', handlers.mousemove)
      canvas.removeEventListener('mousedown', handlers.mousedown)
      canvas.removeEventListener('touchstart', handlers.mousedown)
      canvas.removeEventListener('mouseup', handlers.mouseup)
      canvas.removeEventListener('touchend', handlers.mouseup)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
      motionQuery.removeEventListener('change', onMotionChange)
      canvas.removeEventListener('pointerdown', onPointerDown)
      mcRef.current = null
      engineRef.current = null
      ;(Events.off as (obj: object) => void)(engine)
      Engine.clear(engine)
    }
  }, [containerRef, canvasRef])

  // Effects below are declared after the engine effect so they run once its refs are set.

  useEffect(() => {
    objectRef.current = object
  }, [object])

  useEffect(() => {
    runningRef.current = running
  }, [running])

  useEffect(() => {
    sandboxRef.current = sandbox
  }, [sandbox])

  // §8: the Platforms switch rebuilds or removes them, and wakes every Object so none hovers (§9.1).
  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    syncPlatforms(engine.world, sizeRef.current.w, sizeRef.current.h, sandbox.platforms)
    wakeObjects(engine.world)
  }, [sandbox.platforms])

  // §8: World Settings apply live to the engine and every Object; never recreates the engine.
  useEffect(() => {
    worldRef.current = worldSettings
    const engine = engineRef.current
    if (!engine) return
    engine.gravity.y = worldSettings.gravity
    engine.timing.timeScale = worldSettings.timeScale
    for (const body of engine.world.bodies) if (body.label === 'object') applyWorldSettings(body, worldSettings)
    // A gravity change doesn't wake sleeping Objects (§9.1).
    wakeObjects(engine.world)
  }, [worldSettings])

  // §9.5: only the Select Tool grabs.
  useEffect(() => {
    toolRef.current = tool
    const mc = mcRef.current
    if (!mc) return
    mc.collisionFilter.mask = tool === 'select' ? OBJECT_CATEGORY : 0
    if (tool !== 'select') mc.constraint.bodyB = null
  }, [tool])

  // §11.2: Objects only; Boundaries, Platforms and the MouseConstraint stay.
  const clear = useCallback(() => {
    const engine = engineRef.current
    if (engine) removeObjects(engine.world)
  }, [])

  // §8: rebuilds the Demo Scene's Objects; never touches Platforms. App resets the settings.
  const resetScene = useCallback(() => {
    const engine = engineRef.current
    if (!engine) return
    removeObjects(engine.world)
    Composite.add(engine.world, createDemoScene(sizeRef.current.w, sizeRef.current.h, worldRef.current))
  }, [])

  // §11.5: one burst from the edge opposite gravity, clipped to the remaining capacity. Works while paused.
  const rain = useCallback(() => {
    const engine = engineRef.current
    if (!engine) return
    const capacity = sandboxRef.current.objectCap - countObjects(engine.world)
    if (capacity <= 0) {
      setStats(countCapHit)
      return
    }
    const count = Math.min(RAIN_COUNT.min + Math.floor(Math.random() * (RAIN_COUNT.max - RAIN_COUNT.min + 1)), capacity)
    const { w, h } = sizeRef.current
    const world = worldRef.current
    Composite.add(engine.world, createRain(w, h, count, world.gravity < 0, objectRef.current.density, world))
  }, [])

  return { stats, rain, clear, resetScene }
}
