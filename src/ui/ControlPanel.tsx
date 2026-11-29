import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import {
  ChevronUp,
  Earth,
  Eraser,
  LayoutGrid,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Shapes,
  Shuffle,
  type LucideIcon,
} from 'lucide-react'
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

const RAIL_BUTTON = `grid size-10 place-items-center rounded-[9px] text-text-secondary transition-colors duration-150 motion-reduce:transition-none enabled:hover:bg-elevated enabled:hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS}`

// §4 tablet: each rail icon opens the panel scrolled to its section.
const RAIL_SECTIONS: [string, LucideIcon][] = [
  ['World Settings', Earth],
  ['Object Settings', Shapes],
  ['Presets', LayoutGrid],
]

/** §4 tablet: a 56px icon rail; opening it pushes the 320px panel into the row beside it, no overlay. */
function Rail({ objectCount, onClear, children }: { objectCount: number; onClear: () => void; children: ReactNode }) {
  // The open state is local to the rail: the section scrolled to, or null when collapsed.
  const [section, setSection] = useState<string | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const panel = panelRef.current
    const heading = [...(panel?.querySelectorAll('h2') ?? [])].find((h) => h.textContent === section)
    if (panel && heading?.parentElement) panel.scrollTop = heading.parentElement.offsetTop
  }, [section])

  return (
    <div className="hidden shrink-0 border-l border-border bg-surface sm:max-lg:flex">
      {section !== null && (
        <div ref={panelRef} className="relative w-80 overflow-y-auto border-r border-border">
          {children}
        </div>
      )}
      <nav aria-label="Settings" className="flex w-14 flex-col items-center gap-1 py-2">
        <button
          type="button"
          aria-label={section === null ? 'Expand settings' : 'Collapse settings'}
          aria-expanded={section !== null}
          onClick={() => setSection(section === null ? RAIL_SECTIONS[0][0] : null)}
          className={RAIL_BUTTON}
        >
          {section === null ? <PanelRightOpen size={18} aria-hidden /> : <PanelRightClose size={18} aria-hidden />}
        </button>
        <div className="my-1 h-px w-6 bg-border" aria-hidden />
        {RAIL_SECTIONS.map(([title, Icon]) => (
          <button key={title} type="button" aria-label={title} onClick={() => setSection(title)} className={RAIL_BUTTON}>
            <Icon size={18} aria-hidden />
          </button>
        ))}
        <button
          type="button"
          aria-label="Clear"
          disabled={objectCount === 0}
          onClick={onClear}
          className={`mt-auto ${RAIL_BUTTON}`}
        >
          <Eraser size={18} aria-hidden />
        </button>
      </nav>
    </div>
  )
}

/** §4 mobile: a 72dvh bottom drawer whose 52px handle always peeks. */
function Drawer({ summary, children }: { summary: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-10 flex h-[72dvh] flex-col rounded-t-ui border-t border-border bg-surface transition-transform duration-150 motion-reduce:transition-none sm:hidden ${
        open ? '' : 'translate-y-[calc(100%-52px)]'
      }`}
    >
      {/* §16: the handle spans the viewport, so its §3 ring is inset; a 2px offset would fall off-screen on three sides. */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="flex h-13 shrink-0 items-center gap-3 rounded-t-ui px-4 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-secondary"
      >
        <span className="text-sm font-semibold">Settings</span>
        <span className="truncate font-mono text-xs text-text-secondary">{summary}</span>
        <ChevronUp
          size={18}
          aria-hidden
          className={`ml-auto shrink-0 text-text-secondary transition-transform duration-150 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {/* A flex column so a section's `max-sm:order-last` applies (§4: Sandbox Settings last). */}
      <div
        id={id}
        inert={!open}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain border-t border-border"
      >
        {children}
      </div>
    </div>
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
  const sections = (
    <>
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
    </>
  )
  // §8: one set of sections, three thin wrappers; breakpoint classes pick the one that shows.
  return (
    <>
      <aside className="hidden w-80 shrink-0 overflow-y-auto border-l border-border bg-surface lg:block">{sections}</aside>
      <Rail objectCount={objectCount} onClear={onClear}>
        {sections}
      </Rail>
      <Drawer summary={`${active} · g ${formatNumber(world.gravity)} · ${formatTimeScale(world.timeScale)}`}>
        {sections}
      </Drawer>
    </>
  )
}
