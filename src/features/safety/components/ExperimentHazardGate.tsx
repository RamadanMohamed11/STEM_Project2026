import { useState, type ReactNode } from 'react'
import type { Experiment } from '@/types/experiment'
import { getExperimentPaths } from '@/app/paths'
import { Button } from '@/components/ui/Button'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { getExperimentToolsAndMaterials } from '@/features/experiments/data/experimentToolsAndMaterials'
import {
  getExperimentHazardIds,
  hazardAcknowledgementKey,
  requiresHazardAcknowledgement,
} from '../lib/experimentHazards'
import { acknowledgeHazards, useHazardAcknowledgement } from '../state/hazardAcknowledgement'
import { HazardAlert } from './HazardAlert'

export function ExperimentHazardGate({
  experiment,
  children,
}: {
  experiment: Experiment
  children: ReactNode
}) {
  const ids = getExperimentHazardIds(
    experiment,
    getExperimentToolsAndMaterials(experiment.id)?.materials,
  )
  const identity = hazardAcknowledgementKey(experiment, ids)
  const acknowledged = useHazardAcknowledgement(identity)
  const [checkedKey, setCheckedKey] = useState<string | null>(null)
  if (!requiresHazardAcknowledgement(experiment, ids) || acknowledged) return children
  const checked = checkedKey === identity
  return (
    <section
      className="h-dvh overflow-y-auto bg-canvas p-4 text-ink sm:p-8"
      aria-label="Review experiment hazards"
    >
      <div className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
        <div className="space-y-1.5 border-b border-line pb-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal">
            Laboratory Safety Gate
          </p>
          <h1 className="text-2xl font-semibold text-navy">Before You Enter the Lab</h1>
          <p className="text-sm font-medium text-slate">{experiment.title}</p>
        </div>
        <HazardAlert hazardIds={ids} />
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-line bg-canvas/65 px-4 py-3 font-medium text-navy">
          <input
            type="checkbox"
            checked={checked}
            onChange={(event) => setCheckedKey(event.target.checked ? identity : null)}
            className="size-5 accent-teal"
          />
          I have read the safety precautions
        </label>
        <p className="text-xs leading-relaxed text-slate sm:text-sm">
          Confirm the statement to continue. This choice lasts only while the app is open.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            disabled={!checked}
            onClick={() => {
              if (checked) acknowledgeHazards(identity)
            }}
          >
            Continue to Laboratory
          </Button>
          <ButtonLink to={getExperimentPaths(experiment.id).details} variant="secondary">
            Back to Details
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
