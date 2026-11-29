import { MousePointerClick } from 'lucide-react'

const KEY = 'font-mono text-text-primary'

/** §4: shown over the canvas at 0 Objects; never intercepts clicks. */
export default function EmptyState() {
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center p-6">
      <div className="flex max-w-sm flex-col items-center gap-2 text-center">
        <MousePointerClick size={32} className="mb-2 text-text-secondary" aria-hidden />
        <h2 className="text-base font-semibold">The lab is empty</h2>
        <p className="text-[13px] text-balance text-text-secondary">
          Pick a shape from the toolbar, then click or tap anywhere to drop it in.
        </p>
        <p className="text-xs text-text-secondary">
          <span className={KEY}>C B T</span> shapes · Rain fills it fast · <span className={KEY}>R</span> restores the
          Demo Scene
        </p>
      </div>
    </div>
  )
}
