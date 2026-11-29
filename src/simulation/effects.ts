import { PARTICLE_COUNT, PARTICLE_DRIFT, PARTICLE_LIFE_MS, PARTICLE_POOL } from '../config'

// Collision particles (§15)

export type Particle = { x: number; y: number; vx: number; vy: number; born: number; life: number; colour: string }

/** Preallocated ring: `next` is always the oldest slot, so a burst recycles the oldest first. */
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
