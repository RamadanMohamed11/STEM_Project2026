import { CheckCircle2, ClipboardCheck, FlaskConical, Sparkles } from 'lucide-react'
import { getExperimentPaths } from '@/app/paths'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { ExplainThis } from '@/features/ai/components/ExplainThis'
import { buildExplainPrompt } from '@/features/ai/lib/tutorContext'
import { canStartExperiment } from '@/features/simulations/lib/experimentReadiness'
import type { Experiment } from '@/types/experiment'
import type { ExperimentLearningStagesData } from '../types/learningStages'

export interface ExperimentExpectedResultsSectionProps {
  experiment: Experiment
  learningStages: ExperimentLearningStagesData | undefined
}

export function ExperimentExpectedResultsSection({
  experiment,
  learningStages,
}: ExperimentExpectedResultsSectionProps) {
  const resultsStage =
    learningStages?.stages.find((stage) => stage.kind === 'observations') ??
    learningStages?.stages.at(-1)
  const paths = getExperimentPaths(experiment.id)
  const labAvailable = canStartExperiment(experiment)

  if (!resultsStage) return null

  return (
    <section
      aria-labelledby="experiment-expected-observations-title"
      className="space-y-5 border-t border-line pt-8"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-dark">
            Scientific Outcome &amp; Assessment
          </p>
          <h2
            id="experiment-expected-observations-title"
            className="mt-1 text-xl font-semibold text-navy"
          >
            Expected Observations &amp; Scientific Interpretation
          </h2>
        </div>
        {resultsStage.processBadgeLabel && (
          <span className="inline-flex items-center rounded-full border border-teal/25 bg-teal-soft px-3 py-1 text-xs font-semibold text-teal-dark">
            {resultsStage.processBadgeLabel}
          </span>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-line bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-navy">
            <Sparkles size={16} className="text-teal" aria-hidden="true" />
            <h3>Observable Changes &amp; Expected Outcome</h3>
          </div>
          <p className="text-sm leading-relaxed text-ink/85">{resultsStage.summary}</p>
          {resultsStage.highlights.length > 0 && (
            <ul className="space-y-2 pt-1">
              {resultsStage.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 rounded-lg bg-canvas/70 px-3 py-2 text-xs leading-relaxed text-navy"
                >
                  <CheckCircle2
                    size={15}
                    className="mt-0.5 shrink-0 text-teal"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col justify-between space-y-4 rounded-xl border border-line bg-white p-5 shadow-xs">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-navy">Scientific Explanation</h3>
            <p className="text-xs leading-relaxed text-ink/85 sm:text-sm">
              {resultsStage.scientificExplanation}
            </p>
            {learningStages?.reactionClassificationNote && (
              <p className="rounded-lg border border-teal/20 bg-teal-soft/45 p-3 text-xs leading-relaxed text-navy">
                <strong>Classification: </strong>
                {learningStages.reactionClassificationNote}
              </p>
            )}
          </div>

          <ExplainThis
            experimentId={experiment.id}
            stage="Expected Observations"
            label="Ask AI to explain these observations"
            prompt={buildExplainPrompt({
              kind: 'observation',
              experimentTitle: experiment.title,
              observation: resultsStage.summary,
            })}
            fallback={resultsStage.scientificExplanation}
          />
        </div>
      </div>

      {/* Next Step: Launch 3D Lab or Take Post-Experiment MCQ Quiz */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line-strong/45 bg-gradient-to-br from-white via-white to-teal-soft/55 p-5 shadow-xs sm:flex-row sm:items-center sm:p-6">
        <div className="space-y-1">
          <p className="text-sm font-bold text-navy">
            Ready to Perform &amp; Check Your Understanding?
          </p>
          <p className="text-xs leading-relaxed text-slate sm:text-sm">
            {labAvailable
              ? 'Run the interactive 3D simulation first, then complete the multiple-choice assessment to test what you observed.'
              : 'Review the scientific stages above, then try the practice multiple-choice assessment when available.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
          {labAvailable && (
            <ButtonLink
              to={paths.laboratory}
              variant="primary"
              icon={<FlaskConical size={16} aria-hidden="true" />}
            >
              Open 3D Lab
            </ButtonLink>
          )}
          <ButtonLink
            to={paths.quiz}
            variant={labAvailable ? 'secondary' : 'primary'}
            icon={<ClipboardCheck size={16} aria-hidden="true" />}
          >
            Take Post-Experiment Quiz
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
