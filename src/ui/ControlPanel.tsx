import type { ReactNode } from 'react'
import { Eraser, RotateCcw, Shuffle } from 'lucide-react'
import {
  COLOUR_NAMES,
  OBJECT_COLOURS,
  OBJECT_RANGES,
  PRESETS,
  SANDBOX_RANGES,
  WORLD_RANGES,
  activePreset,
  formatNumber,
  formatTimeScale,
  type ObjectSettings,
  type SandboxSettings,
  type WorldSettings,
} from '../config'
import { Button, FOCUS, Segmented, Slider } from './controls'

const COLOUR_OPTIONS = [
  ...OBJECT_COLOURS.map((colour, i) => ({
    value: colour,
    label: COLOUR_NAMES[i],
    children: <span className="size-3.5 rounded-full" style={{ background: colour }} />,
  })),
  { value: 'random', label: 'Random', children: <Shuffle size={14} aria-hidden /> },
]

const PLATFORM_OPTIONS = [
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
]

function Section({ title, className = '', children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <section className={`flex flex-col gap-4 border-b border-border p-4 ${className}`}>
      <h2 className="text-sm font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export default function ControlPanel({
  world,
  onWorldChange,
  object,
  onObjectChange,
  sandbox,
  onSandboxChange,
  objectCount,
  onClear,
  onReset,
}: {
  world: WorldSettings
  onWorldChange: (world: WorldSettings) => void
  object: ObjectSettings
  onObjectChange: (object: ObjectSettings) => void
  sandbox: SandboxSettings
  onSandboxChange: (sandbox: SandboxSettings) => void
  objectCount: number
  onClear: () => void
  onReset: () => void
}) {
  const active = activePreset(world)
  return (
    <aside className="w-80 shrink-0 overflow-y-auto border-l border-border bg-surface">
      <Section title="World Settings">
        <Slider
          label="Gravity"
          {...WORLD_RANGES.gravity}
          value={world.gravity}
          format={formatNumber}
          onChange={(gravity) => onWorldChange({ ...world, gravity })}
        />
        <Slider
          label="Bounciness"
          {...WORLD_RANGES.bounciness}
          value={world.bounciness}
          format={formatNumber}
          onChange={(bounciness) => onWorldChange({ ...world, bounciness })}
        />
        <Slider
          label="Air resistance"
          {...WORLD_RANGES.airResistance}
          value={world.airResistance}
          format={formatNumber}
          onChange={(airResistance) => onWorldChange({ ...world, airResistance })}
        />
        <Slider
          label="Time scale"
          {...WORLD_RANGES.timeScale}
          value={world.timeScale}
          format={formatTimeScale}
          onChange={(timeScale) => onWorldChange({ ...world, timeScale })}
        />
      </Section>
      <Section title="Object Settings">
        <Slider
          label="Size"
          {...OBJECT_RANGES.size}
          value={object.size}
          format={(size) => `${size} px`}
          onChange={(size) => onObjectChange({ ...object, size })}
        />
        <Slider
          label="Density"
          {...OBJECT_RANGES.density}
          value={object.density}
          format={(density) => formatNumber(density, 4)}
          onChange={(density) => onObjectChange({ ...object, density })}
        />
        <Segmented
          label="Colour"
          options={COLOUR_OPTIONS}
          value={object.colour}
          onChange={(colour) => onObjectChange({ ...object, colour })}
        />
      </Section>
      {/* §4: always open; last in the mobile drawer. */}
      <Section title="Sandbox Settings" className="max-sm:order-last">
        <Slider
          label="Shockwave radius"
          {...SANDBOX_RANGES.shockwaveRadius}
          value={sandbox.shockwaveRadius}
          format={(r) => `${r} px`}
          onChange={(shockwaveRadius) => onSandboxChange({ ...sandbox, shockwaveRadius })}
        />
        <Slider
          label="Object cap"
          {...SANDBOX_RANGES.objectCap}
          value={sandbox.objectCap}
          format={String}
          onChange={(objectCap) => onSandboxChange({ ...sandbox, objectCap })}
        />
        <Segmented
          label="Platforms"
          options={PLATFORM_OPTIONS}
          value={sandbox.platforms ? 'on' : 'off'}
          onChange={(platforms) => onSandboxChange({ ...sandbox, platforms: platforms === 'on' })}
        />
      </Section>
      <Section title="Presets">
        <div className="grid grid-cols-2 gap-2">
          {PRESETS.map(({ name, gravity, timeScale, airResistance }) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === active}
              onClick={() => onWorldChange({ ...world, gravity, timeScale, airResistance })}
              className={`flex flex-col items-start gap-1 rounded-ui border bg-elevated px-3 py-2 text-left transition-colors duration-150 motion-reduce:transition-none ${FOCUS} ${
                name === active ? 'border-primary' : 'border-border hover:bg-border'
              }`}
            >
              <span className="text-[13px] font-medium">{name}</span>
              <span className="font-mono text-xs text-text-secondary">
                g {formatNumber(gravity)} · {formatTimeScale(timeScale)}
              </span>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Simulation">
        <div className="grid grid-cols-2 gap-2">
          <Button onClick={onClear} disabled={objectCount === 0}>
            <Eraser size={16} aria-hidden />
            Clear
          </Button>
          <Button onClick={onReset}>
            <RotateCcw size={16} aria-hidden />
            Reset
          </Button>
        </div>
      </Section>
    </aside>
  )
}
