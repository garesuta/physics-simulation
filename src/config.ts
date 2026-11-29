// Every tuning constant and default lives here (spec §5).

export const WORLD_DEFAULTS = {
  gravity: 1,
  bounciness: 0.8,
  airResistance: 0.01,
  timeScale: 1,
}

export const OBJECT_DEFAULTS = {
  size: 30,
  density: 0.001,
}

export const PLATFORMS_ON = true

export const OBJECT_COLOURS = ['#A78BFA', '#22D3EE', '#34D399', '#FB7185', '#FBBF24', '#F472B6']

// Matter defaults, used for Objects, Platforms and Boundaries.
export const FRICTION = 0.1
export const FRICTION_STATIC = 0.5

// Loop (§9.2).
export const STEP_MS = 1000 / 60
export const MAX_STEPS_PER_FRAME = 4
export const MAX_SPEED = 30
export const MAX_ANGULAR_SPEED = 0.5
export const ESCAPE_NET_MS = 1000
export const ESCAPE_MARGIN = 50
export const RESIZE_SLACK = 1

// Geometry (§9.3).
export const BOUNDARY_THICKNESS = 200
export const PLATFORM_THICKNESS = 20
export const OBJECT_CATEGORY = 0x0001 // Matter default
export const STATIC_CATEGORY = 0x0002

// Drag and throw (§9.5).
export const DRAG_STIFFNESS = 0.2
