import { useId, useState } from 'react'
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { gearItems, getGearProgress, labReadyScenario, type GearItem } from '../data/labReadiness'
import { useLabReadinessStore } from '../state/useLabReadinessStore'
import { SafetyPPEViewer } from './SafetyPPEViewer'

type Feedback = { item: GearItem; kind: 'added' | 'removed' | 'rejected' }

export function LabReadyActivity({ onComplete }: { onComplete?: (complete: boolean) => void }) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set())
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const prefix = useId()
  const { count, total, complete } = getGearProgress(selected)
  function update(next: ReadonlySet<string>) {
    setSelected(next)
    onComplete?.(getGearProgress(next).complete)
    // Only the student's explicit choice updates the existing virtual-lab goggles state.
    useLabReadinessStore.getState().setGoggles(next.has('safety-goggles'))
  }
  function choose(item: GearItem) {
    if (!item.correct) {
      setFeedback({ item, kind: 'rejected' })
      return
    }
    const next = new Set(selected)
    if (next.has(item.id)) {
      next.delete(item.id)
      setFeedback({ item, kind: 'removed' })
    } else {
      next.add(item.id)
      setFeedback({ item, kind: 'added' })
    }
    update(next)
  }
  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-7">
      <p className="rounded-lg bg-teal-soft px-4 py-3 text-sm leading-relaxed text-navy">
        <span className="font-semibold">Scenario: </span>
        {labReadyScenario}
      </p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
        <SafetyPPEViewer />
        <div>
          <h3 className="mb-2 text-lg font-semibold text-navy">
            Choose what today’s activity needs
          </h3>
          <p id={`${prefix}-help`} className="text-sm leading-relaxed text-slate">
            The model is already wearing the example equipment. Choose the items needed for today’s
            activity. Viewing the model does not select items for you.
          </p>
          <div className="mt-4">
            <p id={`${prefix}-progress`} className="mb-2 text-sm font-medium text-teal-dark">
              {count} of {total} required items selected
            </p>
            <progress
              aria-labelledby={`${prefix}-progress`}
              value={count}
              max={total}
              className="block h-2 w-full overflow-hidden rounded-full accent-teal"
            />
          </div>
          <ul
            aria-describedby={`${prefix}-help`}
            className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1"
          >
            {gearItems.map((item) => {
              const on = selected.has(item.id)
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={item.correct ? on : false}
                    onClick={() => choose(item)}
                    className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-teal ${on ? 'border-teal bg-teal-soft text-teal-dark' : 'border-line-strong bg-white text-ink hover:border-teal'}`}
                  >
                    {item.label}
                    {on && <CheckCircle2 size={17} aria-hidden="true" />}
                  </button>
                </li>
              )
            })}
          </ul>
          <div role="status" aria-live="polite" className="mt-4 min-h-12 text-sm leading-relaxed">
            {feedback && (
              <p
                className={`flex items-start gap-2 ${feedback.kind === 'rejected' ? 'text-danger' : 'text-ink'}`}
              >
                {feedback.kind === 'rejected' ? (
                  <XCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2
                    size={17}
                    className="mt-0.5 shrink-0 text-success"
                    aria-hidden="true"
                  />
                )}
                <span>
                  <span className="font-semibold">
                    {feedback.kind === 'rejected'
                      ? `Not in the lab: ${feedback.item.label}. `
                      : feedback.kind === 'removed'
                        ? `Unselected: ${feedback.item.label}. `
                        : `Selected: ${feedback.item.label}. `}
                  </span>
                  {feedback.item.feedback}
                </span>
              </p>
            )}
          </div>
          {complete && (
            <p className="mt-2 rounded-lg border border-success/30 bg-teal-soft px-4 py-3 text-sm font-semibold text-success">
              Every required item is selected. Follow your teacher’s instructions in a real lab.
            </p>
          )}
          <Button
            variant="outline"
            size="md"
            className="mt-4 min-h-11"
            icon={<RotateCcw size={15} aria-hidden="true" />}
            onClick={() => {
              setFeedback(null)
              update(new Set())
            }}
          >
            Start again
          </Button>
        </div>
      </div>
    </div>
  )
}
