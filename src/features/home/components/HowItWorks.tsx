import { ArrowRight } from 'lucide-react'
import { routePaths } from '@/app/paths'
import { ButtonLink } from '@/components/ui/ButtonLink'

const journeySteps = [
  {
    title: 'Review Lab Safety',
    description: 'Learn the basic rules before you begin.',
  },
  {
    title: 'Choose an Experiment',
    description: 'Read what it shows and what you will learn.',
  },
  {
    title: 'Enter the 3D Lab',
    description: 'Try an available simulation and review your results.',
  },
]

export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="rounded-2xl border border-line bg-white p-5 sm:p-8"
    >
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-teal-dark">
        Student Journey
      </p>
      <h2
        id="how-it-works-heading"
        className="text-2xl font-bold tracking-tight text-navy sm:text-3xl"
      >
        How the Website Works
      </h2>
      <ol className="mt-6 grid gap-6 md:grid-cols-3 md:gap-8">
        {journeySteps.map((step, index) => (
          <li key={step.title} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-teal-soft text-sm font-semibold text-teal-dark"
            >
              {index + 1}
            </span>
            <div>
              <h3 className="text-base font-semibold text-navy">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink/80">{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-7 border-t border-line pt-5">
        <ButtonLink
          to={routePaths.safety}
          variant="secondary"
          className="w-full sm:w-auto"
          icon={<ArrowRight size={17} aria-hidden="true" />}
        >
          Start with Safety
        </ButtonLink>
      </div>
    </section>
  )
}
