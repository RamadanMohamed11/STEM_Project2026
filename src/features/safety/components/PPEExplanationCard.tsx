import {
  ChevronLeft,
  ChevronRight,
  Footprints,
  Glasses,
  Hand,
  Shirt,
  UserRound,
  X,
} from 'lucide-react'
import { getPPEGuideItem, getPPEHotspot, ppeHotspots, type PPEItemId } from '../data/ppeViewer'

const icons = {
  coat: Shirt,
  goggles: Glasses,
  gloves: Hand,
  shoes: Footprints,
  hair: UserRound,
} as const

interface PPEExplanationCardProps {
  id: string
  itemId: PPEItemId
  onPrevious: () => void
  onNext: () => void
  onClose: () => void
}

export function PPEExplanationCard({
  id,
  itemId,
  onPrevious,
  onNext,
  onClose,
}: PPEExplanationCardProps) {
  const item = getPPEGuideItem(itemId)
  const hotspot = getPPEHotspot(itemId)
  const Icon = icons[item.icon]

  return (
    <div
      id={id}
      role="region"
      aria-label={`${item.title} explanation`}
      className="border-t border-line-strong/40 bg-teal-soft/50 p-4 text-left sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-teal/20 bg-white text-teal shadow-sm">
            <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate">
              Equipment {hotspot.number} of {ppeHotspots.length}
            </p>
            <h3 className="text-base font-bold leading-snug text-navy sm:text-lg">{item.title}</h3>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${item.title} explanation`}
          title="Close explanation (Escape)"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-line-strong/40 bg-white text-navy transition-colors hover:bg-surface-muted focus-visible:outline-3 focus-visible:outline-teal focus-visible:outline-offset-2"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div key={item.id} className="animate-ppe-callout">
        <p className="mt-3 text-sm font-medium leading-relaxed text-navy">{item.what}</p>

        <dl className="mt-3 grid gap-2.5 rounded-xl border border-line bg-white p-3.5 text-sm leading-relaxed sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-navy">Why it helps</dt>
            <dd className="mt-0.5 text-slate">{item.why}</dd>
          </div>
          <div>
            <dt className="font-semibold text-navy">When to use it</dt>
            <dd className="mt-0.5 text-slate">{item.when}</dd>
          </div>
          <div className="sm:col-span-2 border-t border-line/70 pt-2">
            <dt className="font-semibold text-navy">Avoid</dt>
            <dd className="mt-0.5 text-slate">{item.avoid}</dd>
          </div>
        </dl>

        {item.id === 'gloves' && (
          <p className="mt-2.5 rounded-lg border border-line-strong/40 bg-white px-3 py-2 text-xs font-medium text-navy">
            Activity note: Protective gloves depend on your teacher’s risk assessment and are not
            needed for every practical.
          </p>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate">
          Tip: Press another marker or use Tab and Enter to inspect each item.
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrevious}
            aria-label="Previous PPE item"
            className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-line-strong bg-white px-3 text-xs font-semibold text-navy transition-colors hover:bg-surface-muted focus-visible:outline-3 focus-visible:outline-teal focus-visible:outline-offset-2"
          >
            <ChevronLeft size={16} aria-hidden="true" /> Previous
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next PPE item"
            className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-line-strong bg-white px-3 text-xs font-semibold text-navy transition-colors hover:bg-surface-muted focus-visible:outline-3 focus-visible:outline-teal focus-visible:outline-offset-2"
          >
            Next <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
