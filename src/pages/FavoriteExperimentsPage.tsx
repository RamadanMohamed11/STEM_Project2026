import { Bookmark } from 'lucide-react'
import { routePaths } from '@/app/paths'
import { PageHeader } from '@/components/layout/PageHeader'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { ExperimentCard } from '@/features/experiments/components/ExperimentCard'
import { useExperimentFavorites } from '@/features/experiments/state/experimentFavorites'
import { useStudentExperimentCatalog } from '@/features/experiments/state/useStudentExperimentCatalog'
import { usePageTitle } from '@/hooks/usePageTitle'

export function FavoriteExperimentsPage() {
  usePageTitle('Favorite Experiments')
  const favorites = useExperimentFavorites()
  const { catalog } = useStudentExperimentCatalog()
  const savedExperiments = catalog.experiments.filter((experiment) =>
    favorites.includes(experiment.id),
  )

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Experiments"
        title="Favorite Experiments"
        description="Find the experiments you saved in this browser."
        action={
          <ButtonLink to={routePaths.experiments} variant="secondary">
            Browse Experiments
          </ButtonLink>
        }
      />
      {savedExperiments.length === 0 ? (
        <section
          aria-labelledby="favorites-empty-heading"
          className="space-y-2 rounded-xl border border-line bg-white p-6 sm:p-8"
        >
          <Bookmark size={24} className="mb-3 text-teal-dark" aria-hidden="true" />
          <h2 id="favorites-empty-heading" className="text-xl font-semibold text-navy">
            {favorites.length > 0 ? 'No Saved Experiments Available' : 'No Favorites Yet'}
          </h2>
          <p className="text-sm text-slate">
            Use the bookmark button on an experiment to save it here.
          </p>
        </section>
      ) : (
        <section aria-labelledby="saved-experiments-heading" className="space-y-4">
          <h2 id="saved-experiments-heading" className="text-lg font-semibold text-navy">
            Saved Experiments
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {savedExperiments.map((experiment, index) => (
              <ExperimentCard
                key={experiment.id}
                experiment={experiment}
                category={catalog.categories.find(
                  (category) => category.id === experiment.categoryId,
                )}
                index={index}
              />
            ))}
          </div>
        </section>
      )}
      <p className="sr-only" role="status">
        {savedExperiments.length} saved experiments available
      </p>
    </div>
  )
}
