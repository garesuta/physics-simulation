import { Bodies, Body, Composite, Sleeping, type IChamferableBodyDefinition } from 'matter-js'
import {
  BOUNDARY_THICKNESS,
  FRICTION,
  FRICTION_STATIC,
  OBJECT_COLOURS,
  OBJECT_DEFAULTS,
  PLATFORM_THICKNESS,
  RAIN_EXTENT,
  RAIN_SIZE,
  RAIN_SLOT,
  STATIC_CATEGORY,
  type WorldSettings,
} from '../config'

export type Shape = 'circle' | 'rectangle' | 'triangle'

const staticOptions = (label: 'boundary' | 'platform', angle = 0): IChamferableBodyDefinition => ({
  label,
  angle,
  isStatic: true,
  friction: FRICTION,
  frictionStatic: FRICTION_STATIC,
  collisionFilter: { category: STATIC_CATEGORY },
})

const removeLabelled = (world: Composite, label: string) =>
  Composite.remove(world, world.bodies.filter((b) => b.label === label))

/** Rebuilds the four off-screen Boundaries for a w × h world. */
export function setBoundaries(world: Composite, w: number, h: number) {
  removeLabelled(world, 'boundary')
  const t = BOUNDARY_THICKNESS
  Composite.add(world, [
    Bodies.rectangle(w / 2, h + t / 2, w + 2 * t, t, staticOptions('boundary')),
    Bodies.rectangle(w / 2, -t / 2, w + 2 * t, t, staticOptions('boundary')),
    Bodies.rectangle(-t / 2, h / 2, t, h + 2 * t, staticOptions('boundary')),
    Bodies.rectangle(w + t / 2, h / 2, t, h + 2 * t, staticOptions('boundary')),
  ])
}

/** The only code that builds Platforms. Idempotent: removes every Platform, then adds fresh ones if on (§12). */
export function syncPlatforms(world: Composite, w: number, h: number, on: boolean) {
  removeLabelled(world, 'platform')
  if (!on) return
  Composite.add(world, [
    Bodies.rectangle(0.32 * w, 0.42 * h, 0.36 * w, PLATFORM_THICKNESS, staticOptions('platform', 0.18)),
    Bodies.rectangle(0.68 * w, 0.68 * h, 0.36 * w, PLATFORM_THICKNESS, staticOptions('platform', -0.18)),
  ])
}

export function createObject(
  shape: Shape,
  x: number,
  y: number,
  size: number,
  density: number,
  colour: string,
  world: WorldSettings,
  angle = 0,
) {
  const options: IChamferableBodyDefinition = {
    label: 'object',
    angle,
    render: { fillStyle: colour },
    restitution: world.bounciness,
    frictionAir: world.airResistance,
    friction: FRICTION,
    frictionStatic: FRICTION_STATIC,
  }
  const body =
    shape === 'circle'
      ? Bodies.circle(x, y, size / 2, options)
      : shape === 'rectangle'
        ? Bodies.rectangle(x, y, size, 0.6 * size, options)
        : Bodies.polygon(x, y, 3, size / Math.sqrt(3), { ...options, angle: Math.PI / 2 + angle })
  Body.setDensity(body, density)
  return body
}

// Hand-placed in the top band: [shape, x / w, y / h, size]. Colours cycle through the swatches.
export const DEMO_SCENE: [Shape, number, number, number][] = [
  ['circle', 0.1, 0.1, 34],
  ['rectangle', 0.2, 0.18, 38],
  ['triangle', 0.28, 0.09, 36],
  ['circle', 0.36, 0.22, 28],
  ['rectangle', 0.45, 0.12, 32],
  ['circle', 0.54, 0.2, 40],
  ['triangle', 0.62, 0.1, 30],
  ['circle', 0.7, 0.25, 26],
  ['rectangle', 0.79, 0.14, 36],
  ['circle', 0.88, 0.08, 32],
]

export const createDemoScene = (w: number, h: number, world: WorldSettings) =>
  DEMO_SCENE.map(([shape, fx, fy, size], i) =>
    createObject(shape, fx * w, fy * h, size, OBJECT_DEFAULTS.density, OBJECT_COLOURS[i % OBJECT_COLOURS.length], world),
  )

const SHAPES: Shape[] = ['circle', 'rectangle', 'triangle']
const randomInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)]

/**
 * Rain (§11.5): up to `count` random Objects in a slot grid, filled row by row from the top edge
 * (or the bottom edge when `fromBottom`), never past half the world height. Jitter keeps each
 * Object inside its slot at any rotation, so neighbours never overlap.
 */
export function createRain(w: number, h: number, count: number, fromBottom: boolean, density: number, world: WorldSettings) {
  const cols = Math.floor(w / RAIN_SLOT)
  const rows = Math.floor(h / 2 / RAIN_SLOT)
  const n = Math.min(count, cols * rows)
  const left = (w - cols * RAIN_SLOT) / 2
  const bodies = []
  for (let i = 0; i < n; i++) {
    const shape = pick(SHAPES)
    const size = randomInt(RAIN_SIZE.min, RAIN_SIZE.max)
    const jitter = (RAIN_SLOT - RAIN_EXTENT[shape] * size) / 2
    const x = left + (i % cols) * RAIN_SLOT + RAIN_SLOT / 2 + (Math.random() * 2 - 1) * jitter
    const fromEdge = Math.floor(i / cols) * RAIN_SLOT + RAIN_SLOT / 2 + (Math.random() * 2 - 1) * jitter
    const y = fromBottom ? h - fromEdge : fromEdge
    bodies.push(createObject(shape, x, y, size, density, pick(OBJECT_COLOURS), world, Math.random() * Math.PI * 2))
  }
  return bodies
}

export const removeObjects = (world: Composite) => removeLabelled(world, 'object')

export const countObjects = (world: Composite) => world.bodies.filter((b) => b.label === 'object').length

export function wakeObjects(world: Composite) {
  for (const body of world.bodies) if (body.label === 'object') Sleeping.set(body, false)
}

const shift = { x: 0, y: 0 }
const zero = { x: 0, y: 0 }

/** Shifts every Object whose bounds overshoot a world edge by more than `slack` back flush inside, and stops it (§9.4). */
export function clampObjects(world: Composite, w: number, h: number, slack: number) {
  for (const body of world.bodies) {
    if (body.label !== 'object') continue
    const { min, max } = body.bounds
    shift.x = min.x < -slack ? -min.x : max.x > w + slack ? w - max.x : 0
    shift.y = min.y < -slack ? -min.y : max.y > h + slack ? h - max.y : 0
    if (shift.x === 0 && shift.y === 0) continue
    Body.translate(body, shift)
    Body.setVelocity(body, zero)
  }
}
