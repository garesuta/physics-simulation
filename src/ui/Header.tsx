import { Atom } from 'lucide-react'

export default function Header() {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface px-4">
      <div className="grid size-8 place-items-center rounded-[9px] bg-primary/20 text-primary ring-1 ring-primary/50 ring-inset">
        <Atom size={18} aria-hidden />
      </div>
      <span className="text-base font-semibold whitespace-nowrap">Gravity Lab</span>
      <span className="text-[13px] whitespace-nowrap text-text-secondary">Interactive Physics Sandbox</span>
    </header>
  )
}
