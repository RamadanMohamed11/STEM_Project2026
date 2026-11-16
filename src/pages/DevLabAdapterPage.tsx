import { Link, useSearchParams } from 'react-router'
import { getExperimentPaths } from '@/app/paths'
import { benchAdapterFixture } from '@/features/simulations/dev/benchAdapterFixture'
import {
  BenchLaboratory,
  BenchAdapterResults,
} from '@/features/simulations/components/BenchLaboratory'
import { usePageTitle } from '@/hooks/usePageTitle'

export function DevLabAdapterPage() {
  const [params] = useSearchParams()
  usePageTitle('Development Laboratory Adapter')
  const root = '/dev/lab-adapter'
  if (params.get('view') === 'results')
    return (
      <main>
        <BenchAdapterResults adapter={benchAdapterFixture} laboratoryPath={root} />
      </main>
    )
  if (params.get('view') === 'details')
    return (
      <main className="mx-auto max-w-2xl space-y-5 p-6 text-ink">
        <h1 className="text-2xl font-semibold">Development Adapter Check</h1>
        <p>
          This verifies shared laboratory integration. Measuring Liquid Volume remains Coming Soon
          until LAB-02 is complete.
        </p>
        <nav className="flex flex-wrap gap-4">
          <Link className="inline-flex min-h-11 items-center underline" to={root}>
            Open Adapter Check
          </Link>
          <Link className="inline-flex min-h-11 items-center underline" to={`${root}?view=results`}>
            View Results
          </Link>
          <Link
            className="inline-flex min-h-11 items-center underline"
            to={getExperimentPaths('exp-salt-water-001').laboratory}
          >
            Open Salt Laboratory
          </Link>
        </nav>
      </main>
    )
  return (
    <main>
      <BenchLaboratory
        adapter={benchAdapterFixture}
        detailsPath={`${root}?view=details`}
        resultsPath={`${root}?view=results`}
        development
      />
    </main>
  )
}
