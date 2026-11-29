# Gravity Lab

An interactive 2D physics sandbox where users spawn, throw, and disturb objects under configurable world conditions.

## World

**Object**:
A dynamic body the user can spawn, grab, throw, and delete: a circle, rectangle, or triangle.
_Avoid_: Body, shape, item, entity

**Boundary**:
An invisible static wall enclosing the world. Never an Object; never deletable.
_Avoid_: Wall, border, edge

**Platform**:
A visible static obstacle inside the world, such as the angled ledges in the Demo Scene. Never an Object; never deleted one at a time. The Platforms switch in Sandbox Settings removes or restores them all.
_Avoid_: Obstacle, ledge, ramp

**Demo Scene**:
The starting arrangement of Objects and Platforms shown on load and restored by Reset.
_Avoid_: Initial scene, default scene

## Controls

**World Settings**:
The live values governing the whole simulation: gravity, bounciness, air resistance, and time scale.
_Avoid_: Config, options, parameters

**Object Settings**:
The values stamped onto each newly spawned Object: size, density, and colour. The shape comes from the active Tool, not from Object Settings. Existing Objects keep the values they were spawned with.
_Avoid_: Brush, spawn options

**Sandbox Settings**:
The user-tunable limits of the sandbox itself, not of its physics: the Shockwave radius, the Object cap, and whether the Platforms are present. Untouched by Presets and Clear; restored by Reset.
_Avoid_: Advanced settings, limits, config

**Preset**:
A named bundle of World Settings (Earth, Moon, Space, Reverse Gravity, Slow Motion) applied in one action.
_Avoid_: Environment, mode, profile

**Tool**:
The active pointer mode deciding what a click on the canvas does (select, spawn a shape, delete, shockwave).
_Avoid_: Mode, brush, cursor

**Clear**:
Removes every Object, keeping Boundaries, Platforms, and current World Settings.
_Avoid_: Delete all, wipe

**Reset**:
Restores default World Settings, default Object Settings, default Sandbox Settings, and the Demo Scene.
_Avoid_: Restart, reload

## Effects

**Rain**:
A burst of randomized Objects released from the world edge opposite gravity.
_Avoid_: Object rain, spawn rain, shower

**Shockwave**:
A radial impulse pushing nearby Objects outward from a point, with a matching expanding ring.
_Avoid_: Explosion, blast, pulse
