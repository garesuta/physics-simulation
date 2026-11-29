import type { Body } from 'matter-js'
import { CANVAS, GRID_BRIGHT_EVERY, GRID_CELL, OBJECT_ALPHA, OBJECT_GLOW, OBJECT_OUTLINE_WIDTH, PARTICLE_SIZE } from '../config'
import type { ParticlePool } from './effects'

function gridLines(ctx: CanvasRenderingContext2D, w: number, h: number, every: number, colour: string) {
  ctx.beginPath()
  for (let x = 0; x <= w; x += GRID_CELL * every) {
    ctx.moveTo(x + 0.5, 0)
    ctx.lineTo(x + 0.5, h)
  }
  for (let y = 0; y <= h; y += GRID_CELL * every) {
    ctx.moveTo(0, y + 0.5)
    ctx.lineTo(w, y + 0.5)
  }
  ctx.strokeStyle = colour
  ctx.stroke()
}

function tracePath(ctx: CanvasRenderingContext2D, body: Body) {
  ctx.beginPath()
  if (body.circleRadius) {
    ctx.arc(body.position.x, body.position.y, body.circleRadius, 0, Math.PI * 2)
    return
  }
  const v = body.vertices
  ctx.moveTo(v[0].x, v[0].y)
  for (let i = 1; i < v.length; i++) ctx.lineTo(v[i].x, v[i].y)
  ctx.closePath()
}

/** Draws one frame in CSS pixels (§13 steps 1–5). Boundaries are not drawn. */
export function draw(ctx: CanvasRenderingContext2D, bodies: Body[], w: number, h: number, dpr: number) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.fillStyle = CANVAS.background
  ctx.fillRect(0, 0, w, h)

  ctx.lineWidth = 1
  gridLines(ctx, w, h, 1, CANVAS.gridFaint)
  gridLines(ctx, w, h, GRID_BRIGHT_EVERY, CANVAS.gridBright)

  for (const body of bodies) {
    if (body.label !== 'platform') continue
    tracePath(ctx, body)
    ctx.fillStyle = CANVAS.platformFill
    ctx.fill()
    ctx.strokeStyle = CANVAS.platformOutline
    ctx.stroke()
  }

  ctx.lineWidth = OBJECT_OUTLINE_WIDTH
  ctx.strokeStyle = CANVAS.objectOutline
  ctx.shadowBlur = OBJECT_GLOW
  for (const body of bodies) {
    if (body.label !== 'object') continue
    const colour = body.render.fillStyle ?? '#FFFFFF'
    tracePath(ctx, body)
    ctx.shadowColor = colour
    ctx.globalAlpha = OBJECT_ALPHA
    ctx.fillStyle = colour
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.stroke()
  }
  ctx.shadowBlur = 0
}

/** §13 step 7: called after `draw`, in its CSS-pixel transform. Particles fade linearly over their life. */
export function drawParticles(ctx: CanvasRenderingContext2D, pool: ParticlePool, now: number) {
  const half = PARTICLE_SIZE / 2
  for (const p of pool.particles) {
    const age = now - p.born
    if (age >= p.life) continue
    ctx.globalAlpha = 1 - age / p.life
    ctx.fillStyle = p.colour
    ctx.fillRect(p.x + p.vx * age - half, p.y + p.vy * age - half, PARTICLE_SIZE, PARTICLE_SIZE)
  }
  ctx.globalAlpha = 1
}
