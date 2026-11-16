import type { CatalogData } from './catalogSelectors.ts'
import { egyptianExperiments } from '../../curriculum/data/egyptianCurriculum.ts'

/** Published catalogs are authoritative. Local curriculum fallback is for the backend-free preview only. */
export function resolveStudentExperiment(
  catalog: CatalogData,
  id: string | undefined,
  allowLocalFallback = false,
) {
  if (!id) return undefined
  return (
    catalog.experiments.find((e) => e.id === id) ??
    (allowLocalFallback
      ? (catalog.curriculum?.experiments.find((e) => e.id === id) ??
        egyptianExperiments.find((e) => e.id === id))
      : undefined)
  )
}
