import { Body, type Composite } from 'matter-js'
import {
  MAX_SPEED,
  OBJECT_DEFAULTS,
  SHOCKWAVE_MASS_EXPONENT,
  SHOCKWAVE_RING_MS,
  SHOCKWAVE_STRENGTH,
  WORLD_DEFAULTS,
} from '../config'
import { createObject, wakeObjects } from './world'

// Shockwave (§11.4)

/** A ring fired at `start` (wall-clock ms, `performance.now()`), growing to `r` over SHOCKWAVE_RING_MS. */
export type Ring = { x: number; y: number; r: number; start: number }

// The mass of a default Object: a circle of size 30 and density 0.001.
const REF_MASS = createObject('circle', 0, 0, OBJECT_DEFAULTS.size, OBJECT_DEFAULTS.density, '', WORLD_DEFAULTS).mass

/** Blasts every Object within `r` of (x, y) outward, wakes them all, and queues a ring. Works while paused. */
export function fireShockwave(world: Composite, rings: Ring[], x: number, y: number, r: number, now: number) {
  for (const body of world.bodies) {
    if (body.label !== 'object') continue
    let dx = body.position.x - x
    let dy = body.position.y - y
    const d = Math.hypot(dx, dy)
    if (d >= r) continue
    if (d === 0) {
      const angle = Math.random() * Math.PI * 2
      dx = Math.cos(angle)
      dy = Math.sin(angle)
    } else {
      dx /= d
      dy /= d
    }
    const dv = Math.min(SHOCKWAVE_STRENGTH * (1 - d / r) * (REF_MASS / body.mass) ** SHOCKWAVE_MASS_EXPONENT, MAX_SPEED)
    const v = Body.getVelocity(body)
    Body.setVelocity(body, { x: v.x + dx * dv, y: v.y + dy * dv })
  }
  wakeObjects(world)
  rings.push({ x, y, r, start: now })
}

/** Drops the rings that have finished playing. */
export function pruneRings(rings: Ring[], now: number) {
  for (let i = rings.length - 1; i >= 0; i--) if (now - rings[i].start >= SHOCKWAVE_RING_MS) rings.splice(i, 1)
}
