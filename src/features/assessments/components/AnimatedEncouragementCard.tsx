import { ArrowRight, Award, FlaskConical, Sparkles, TrendingUp } from 'lucide-react'
import { Link } from 'react-router'
import { getExperimentPaths, routePaths } from '@/app/paths'
import { StatusPill } from '@/components/ui/StatusPill'
import { useStudentExperimentCatalog } from '@/features/experiments/state/useStudentExperimentCatalog'
import { canStartExperiment } from '@/features/simulations/lib/experimentReadiness'
import { getPerformanceFeedback, type PerformanceTier } from '../lib/performanceFeedback'

const PERFORMANCE_LEVEL_LABELS: Record<PerformanceTier, string> = {
  perfect: 'Mastery Level · Outstanding',
  excellent: 'Advanced Level · Very Good',
  good: 'Developing Level · Good Progress',
  practice: 'Foundation Level · Keep Practicing',
}

export interface AnimatedEncouragementCardProps {
  experimentId: string
  percentage: number
}

/**
 * Animated post-assessment encouragement banner displaying the student's performance level
 * and motivating them to continue to the next interactive experiment in the curriculum.
 */
export function AnimatedEncouragementCard({
  experimentId,
  percentage,
}: AnimatedEncouragementCardProps) {
  const { catalog } = useStudentExperimentCatalog()
  const feedback = getPerformanceFeedback(percentage)
  const levelLabel = PERFORMANCE_LEVEL_LABELS[feedback.tier]

  const playableExperiments = catalog.experiments.filter((exp) => canStartExperiment(exp))
  const currentIdx = playableExperiments.findIndex((exp) => exp.id === experimentId)
  const nextExperiment =
    playableExperiments.length > 1
      ? playableExperiments[(currentIdx + 1) % playableExperiments.length]
      : null

  return (
    <section
      aria-label="Animated learning encouragement"
      className="animate-fade-in-up relative overflow-hidden rounded-2xl border border-line-strong/50 bg-gradient-to-br from-white via-teal-soft/35 to-surface-muted/65 p-5 shadow-card sm:p-6"
    >
      {/* Animated top shimmer bar */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-navy via-teal to-teal-light"
      />

      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-xs">
              <Sparkles
                size={13}
                className="text-teal-light motion-safe:animate-pulse"
                aria-hidden="true"
              />
              <span>Keep Exploring Chemistry</span>
            </span>
            <StatusPill
              tone={percentage >= 80 ? 'ready' : percentage >= 50 ? 'info' : 'warning'}
              dot
            >
              {levelLabel}
            </StatusPill>
          </div>

          <h3 className="flex items-center gap-2 text-lg font-bold text-navy sm:text-xl">
            <Award
              size={20}
              className="shrink-0 text-teal motion-safe:animate-bounce"
              aria-hidden="true"
            />
            <span>
              {percentage >= 80
                ? 'Fantastic Scientific Thinking — Keep the Momentum Going!'
                : percentage >= 50
                  ? 'Solid Effort — Every Experiment Builds Stronger Lab Confidence!'
                  : 'Great First Step — Reviewing the Lab Makes Concepts Click!'}
            </span>
          </h3>

          <p className="max-w-2xl text-xs leading-relaxed text-ink/80 sm:text-sm">
            {nextExperiment
              ? `Continue your secondary chemistry journey with the next interactive 3D experiment: "${nextExperiment.title}".`
              : 'Explore more units and lessons in the Experiments Library to reinforce your practical chemistry skills.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
          {nextExperiment ? (
            <Link
              to={getExperimentPaths(nextExperiment.id).details}
              className="group inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-teal-dark sm:text-sm focus-visible:outline-teal"
            >
              <FlaskConical size={16} aria-hidden="true" />
              <span>Next Experiment</span>
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          ) : null}
          <Link
            to={routePaths.grades}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-semibold text-navy transition-all hover:-translate-y-0.5 hover:border-teal/40 hover:bg-canvas sm:text-sm focus-visible:outline-teal"
          >
            <TrendingUp size={15} className="text-teal" aria-hidden="true" />
            <span>Curriculum Units</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
