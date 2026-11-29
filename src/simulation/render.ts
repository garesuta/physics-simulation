import type { Body } from 'matter-js'

const BACKGROUND = '#0B0F19'
const ELEVATED = '#1E293B'
const GRID_FAINT = 'rgba(39, 52, 73, 0.35)' // border colour
const GRID_BRIGHT = 'rgba(39, 52, 73, 0.8)'
const PLATFORM_OUTLINE = 'rgba(148, 163, 184, 0.25)'
const OBJECT_OUTLINE = 'rgba(255, 255, 255, 0.35)'
const CELL = 32

function gridLines(ctx: CanvasRenderingContext2D, w: number, h: number, every: number, colour: string) {
  ctx.beginPath()
  for (let x = 0; x <= w; x += CELL * every) {
    ctx.moveTo(x + 0.5, 0)
    ctx.lineTo(x + 0.5, h)
  }
  for (let y = 0; y <= h; y += CELL * every) {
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
  ctx.fillStyle = BACKGROUND
  ctx.fillRect(0, 0, w, h)

  ctx.lineWidth = 1
  gridLines(ctx, w, h, 1, GRID_FAINT)
  gridLines(ctx, w, h, 4, GRID_BRIGHT)

  for (const body of bodies) {
    if (body.label !== 'platform') continue
    tracePath(ctx, body)
    ctx.fillStyle = ELEVATED
    ctx.fill()
    ctx.strokeStyle = PLATFORM_OUTLINE
    ctx.stroke()
  }

  ctx.lineWidth = 1.5
  ctx.strokeStyle = OBJECT_OUTLINE
  ctx.shadowBlur = 16
  for (const body of bodies) {
    if (body.label !== 'object') continue
    const colour = body.render.fillStyle ?? '#FFFFFF'
    tracePath(ctx, body)
    ctx.shadowColor = colour
    ctx.globalAlpha = 0.87
    ctx.fillStyle = colour
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.stroke()
  }
  ctx.shadowBlur = 0
}
