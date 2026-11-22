import { Bookmark } from 'lucide-react'
import { toggleExperimentFavorite, useIsExperimentFavorite } from '../state/experimentFavorites'

interface ExperimentFavoriteButtonProps {
  experimentId: string
  experimentTitle: string
  showLabel?: boolean
}

export function ExperimentFavoriteButton({
  experimentId,
  experimentTitle,
  showLabel = false,
}: ExperimentFavoriteButtonProps) {
  const saved = useIsExperimentFavorite(experimentId)
  return (
    <button
      type="button"
      aria-label={`Favorite: ${experimentTitle}`}
      aria-pressed={saved}
      title={saved ? 'Remove from Favorites' : 'Save to Favorites'}
      onClick={() => toggleExperimentFavorite(experimentId)}
      className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal ${saved ? 'border-teal bg-teal-soft text-teal-dark hover:bg-white' : 'border-line bg-white text-navy hover:border-teal hover:text-teal-dark'}`}
    >
      <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
      {showLabel && <span aria-hidden="true">Favorite</span>}
    </button>
  )
}
