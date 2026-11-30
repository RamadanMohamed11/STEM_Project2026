import { ArrowRight, FlaskConical } from 'lucide-react'
import { Link } from 'react-router'
import { routePaths } from '@/app/paths'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { ChemistryHeroBanner } from '@/features/home/components/ChemistryHeroBanner'
import { HowItWorks } from '@/features/home/components/HowItWorks'
import { StudentAccessSection } from '@/features/home/components/StudentAccessSection'
import { WebsiteIntroduction } from '@/features/home/components/WebsiteIntroduction'
import { usePageTitle } from '@/hooks/usePageTitle'

export function HomePage() {
  usePageTitle('Home')

  return (
    <div className="space-y-10 pb-3 sm:space-y-12">
      <section
        aria-labelledby="home-title"
        className="home-hero overflow-hidden rounded-2xl border border-line bg-white shadow-card lg:grid lg:grid-cols-[minmax(0,1.16fr)_minmax(0,0.94fr)]"
      >
        <div className="flex flex-col justify-center px-5 py-6 sm:px-10 sm:py-10 xl:px-12 xl:py-12">
          <p className="home-hero-kicker mb-4 text-sm font-semibold text-teal-dark">
            STEM Virtual Lab
          </p>
          <h1
            id="home-title"
            className="home-hero-title max-w-2xl text-3xl font-bold leading-tight tracking-tight text-navy sm:text-4xl xl:text-5xl"
          >
            Explore Chemistry <span className="text-teal">in a 3D Lab</span>
          </h1>
          <p className="home-hero-description mt-4 max-w-xl text-base leading-relaxed text-ink/80">
            A virtual chemistry lab for secondary school students. Explore lab tools, follow guided
            steps, and see what happens as you experiment.
          </p>
          <div className="home-hero-actions mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
            <ButtonLink
              to={routePaths.laboratoryPreview}
              size="lg"
              className="motion-safe:active:scale-[0.96]"
              icon={<FlaskConical size={18} aria-hidden="true" />}
            >
              Try the 3D Lab
            </ButtonLink>
            <Link
              to={routePaths.experiments}
              className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-md text-sm font-semibold text-teal-dark hover:underline focus-visible:outline-3 focus-visible:outline-teal focus-visible:outline-offset-2"
            >
              Explore Experiments{' '}
              <ArrowRight
                size={17}
                aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1.5 motion-safe:group-focus-visible:translate-x-1.5"
              />
            </Link>
          </div>
        </div>
        <ChemistryHeroBanner />
      </section>

      <WebsiteIntroduction />
      <StudentAccessSection />
      <HowItWorks />

      <aside aria-label="Content status" className="border-t border-line pt-5">
        <p className="max-w-3xl text-sm leading-relaxed text-ink/80">
          Try the salt-dissolution demo now. Curriculum content and practice questions are drafts
          awaiting teacher review. Planned experiments are marked Coming Soon.
        </p>
      </aside>
    </div>
  )
}
