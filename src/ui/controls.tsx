import { useId, type CSSProperties, type ReactNode } from 'react'

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary'

/** Shows to the right of its `group relative` parent on hover and keyboard focus; never on (hover: none) devices. */
export function Tooltip({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-full ml-3 hidden -translate-y-1/2 items-center gap-2 rounded-lg border border-border bg-elevated px-2 py-1 text-xs whitespace-nowrap text-text-primary group-hover:flex [@media(hover:hover)]:group-focus-visible:flex"
    >
      {children}
    </span>
  )
}

export function Slider({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  format: (value: number) => string
  onChange: (value: number) => void
}) {
  const id = useId()
  const text = format(value)
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between text-[13px]">
        <label htmlFor={id} className="text-text-secondary">
          {label}
        </label>
        <span className="font-mono text-secondary">{text}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={text}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`slider ${FOCUS}`}
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
      />
    </div>
  )
}

/** A row of toggle buttons. An option with `children` shows them instead of its label, which becomes its aria-label. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: T; label: string; children?: ReactNode }[]
  value: T
  onChange: (value: T) => void
}) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2">
      <span id={id} className="text-[13px] text-text-secondary">
        {label}
      </span>
      <div className="flex gap-1 rounded-ui bg-background p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-label={option.children ? option.label : undefined}
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className={`grid h-8 flex-1 place-items-center rounded-lg text-[13px] transition-colors duration-150 motion-reduce:transition-none ${FOCUS} ${
              option.value === value ? 'bg-elevated text-text-primary' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {option.children ?? option.label}
          </button>
        ))}
      </div>
    </div>
  )
}
