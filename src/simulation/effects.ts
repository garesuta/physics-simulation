import { Body, type Composite } from 'matter-js'
import {
  MAX_SPEED,
  OBJECT_DEFAULTS,
  PARTICLE_COUNT,
  PARTICLE_DRIFT,
  PARTICLE_LIFE_MS,
  PARTICLE_POOL,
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

/** Pushes every Object within `r` of (x, y) outward, wakes them all, and queues a ring. Works while paused. */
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

// Collision particles (§15)

export type Particle = { x: number; y: number; vx: number; vy: number; born: number; life: number; colour: string }

/** Preallocated circular buffer: `next` is always the oldest slot, so a burst recycles the oldest first. */
export type ParticlePool = { particles: Particle[]; next: number }

export function createParticlePool(): ParticlePool {
  const particles = Array.from({ length: PARTICLE_POOL }, () => ({ x: 0, y: 0, vx: 0, vy: 0, born: 0, life: 0, colour: '' }))
  return { particles, next: 0 }
}

/** Writes one burst at (x, y), alternating the two colours. Drift is a pure function of wall-clock age; no physics. */
export function burstParticles(pool: ParticlePool, x: number, y: number, speed: number, colourA: string, colourB: string, now: number) {
  const count = Math.min(Math.max(Math.round(speed * PARTICLE_COUNT.perSpeed), PARTICLE_COUNT.min), PARTICLE_COUNT.max)
  for (let i = 0; i < count; i++) {
    const p = pool.particles[pool.next]
    pool.next = (pool.next + 1) % pool.particles.length
    const angle = Math.random() * Math.PI * 2
    const drift = PARTICLE_DRIFT.min + Math.random() * (PARTICLE_DRIFT.max - PARTICLE_DRIFT.min)
    p.x = x
    p.y = y
    p.vx = Math.cos(angle) * drift
    p.vy = Math.sin(angle) * drift
    p.born = now
    p.life = PARTICLE_LIFE_MS.min + Math.random() * (PARTICLE_LIFE_MS.max - PARTICLE_LIFE_MS.min)
    p.colour = i % 2 ? colourB : colourA
  }
}
