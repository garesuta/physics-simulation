// Every tuning constant and default lives here (spec §5).

export const WORLD_DEFAULTS = {
  gravity: 1,
  bounciness: 0.8,
  airResistance: 0.01,
  timeScale: 1,
}

export type WorldSettings = typeof WORLD_DEFAULTS

export const WORLD_RANGES = {
  gravity: { min: -2, max: 2, step: 0.005 },
  bounciness: { min: 0, max: 1, step: 0.05 },
  airResistance: { min: 0, max: 0.1, step: 0.001 },
  timeScale: { min: 0.1, max: 2, step: 0.05 },
}

// Presets (§6): each sets only these three World Settings.
export const PRESETS = [
  { name: 'Earth', gravity: 1, timeScale: 1, airResistance: 0.01 },
  { name: 'Moon', gravity: 0.165, timeScale: 1, airResistance: 0 },
  { name: 'Space', gravity: 0, timeScale: 1, airResistance: 0 },
  { name: 'Reverse Gravity', gravity: -1, timeScale: 1, airResistance: 0.01 },
  { name: 'Slow Motion', gravity: 1, timeScale: 0.25, airResistance: 0.01 },
]

/** The first Preset whose three values exactly equal `world`, or 'Custom'. Derived, never stored. */
export const activePreset = (world: WorldSettings) =>
  PRESETS.find(
    (p) => p.gravity === world.gravity && p.timeScale === world.timeScale && p.airResistance === world.airResistance,
  )?.name ?? 'Custom'

/** `colour` is one of OBJECT_COLOURS, or 'random'. */
export type ObjectSettings = { size: number; density: number; colour: string }

export const OBJECT_DEFAULTS: ObjectSettings = {
  size: 30,
  density: 0.001,
  colour: 'random',
}

export const OBJECT_RANGES = {
  size: { min: 15, max: 60, step: 1 },
  density: { min: 0.0005, max: 0.005, step: 0.0005 },
}

// Sandbox Settings (§5): never touched by Presets or Clear, restored by Reset.
export const SANDBOX_DEFAULTS = {
  shockwaveRadius: 250,
  objectCap: 150,
  platforms: true,
}

export type SandboxSettings = typeof SANDBOX_DEFAULTS

export const SANDBOX_RANGES = {
  shockwaveRadius: { min: 100, max: 500, step: 10 },
  objectCap: { min: 20, max: 300, step: 10 },
}

export const OBJECT_COLOURS = ['#A78BFA', '#22D3EE', '#34D399', '#FB7185', '#FBBF24', '#F472B6']
export const COLOUR_NAMES = ['Violet', 'Cyan', 'Green', 'Rose', 'Amber', 'Pink'] // same order as OBJECT_COLOURS

// Number display (§5): trailing zeros trimmed.
export const formatNumber = (n: number, decimals = 3) => String(Number(n.toFixed(decimals)))
export const formatTimeScale = (n: number) => `${n.toFixed(2)}×`

// Matter defaults, used for Objects, Platforms and Boundaries.
export const FRICTION = 0.1
export const FRICTION_STATIC = 0.5

// Loop (§9.2).
export const STEP_MS = 1000 / 60
export const SUBSTEPS_PER_TIME_SCALE = 2 // a base step runs ceil(2 × timeScale) substeps
export const MAX_STEPS_PER_FRAME = 4
export const MAX_SPEED = 30
export const MAX_ANGULAR_SPEED = 0.5
export const ESCAPE_NET_MS = 1000
export const ESCAPE_MARGIN = 50
export const RESIZE_SLACK = 1

// Rain (§11.5).
export const RAIN_COUNT = { min: 20, max: 30 }
export const RAIN_SIZE = { min: 20, max: 42 }
export const RAIN_SLOT = 50
// Widest extent at any rotation, as a multiple of size: circle 1, rectangle its diagonal, triangle its circumscribed diameter.
export const RAIN_EXTENT = { circle: 1, rectangle: 1.17, triangle: 1.16 }

// Shockwave (§11.4).
export const SHOCKWAVE_STRENGTH = 25
export const SHOCKWAVE_MASS_EXPONENT = 0.5
export const SHOCKWAVE_RING_MS = 450
export const SHOCKWAVE_RING_WIDTH = 2
export const SHOCKWAVE_RING_GLOW = 16

// Live statistics (§14).
export const STATS_MS = 250
export const CAP_FLASH_MS = 1000

// Geometry (§9.3).
export const BOUNDARY_THICKNESS = 200
export const PLATFORM_THICKNESS = 20
export const OBJECT_CATEGORY = 0x0001 // Matter default
export const STATIC_CATEGORY = 0x0002

// Drag and throw (§9.5).
export const DRAG_STIFFNESS = 0.2
// Furthest the drag target may sit from the held point, per engine step. Keeps the pull weak enough
// that collisions win, so a held Object can't be forced through a Platform or Boundary.
export const DRAG_MAX_REACH = 20

// Canvas drawing (§13). Canvas needs literal colours, so the §3 tokens are repeated here.
export const CANVAS = {
  background: '#0B0F19',
  platformFill: '#1E293B', // elevated surface
  gridFaint: 'rgba(39, 52, 73, 0.35)', // border colour
  gridBright: 'rgba(39, 52, 73, 0.8)',
  platformOutline: 'rgba(148, 163, 184, 0.25)',
  objectOutline: 'rgba(255, 255, 255, 0.35)',
  shockwave: '#22D3EE', // secondary accent
}
export const GRID_CELL = 32
export const GRID_BRIGHT_EVERY = 4
export const OBJECT_ALPHA = 0.87
export const OBJECT_OUTLINE_WIDTH = 1.5
export const OBJECT_GLOW = 16

// Collision particles (§15).
export const PARTICLE_MIN_SPEED = 6 // impact speed that fires a burst
export const PARTICLE_COUNT = { min: 3, max: 10, perSpeed: 1 / 3 } // clamp(round(speed / 3), 3, 10)
export const PARTICLE_POOL = 200
export const PARTICLE_MAX_BURSTS = 4 // per frame
export const PARTICLE_LIFE_MS = { min: 400, max: 600 }
export const PARTICLE_DRIFT = { min: 0.03, max: 0.15 } // px per ms
export const PARTICLE_SIZE = 3 // px, square
