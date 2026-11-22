import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import {
  catalogResultsPath,
  catalogSearchParams,
  clearCatalogFilters,
  hasExplicitCatalogView,
  readCatalogFilters,
} from './catalogUrlState'
import { filterExperiments } from './catalogSelectors'
import type { CatalogData, CatalogFilters } from './catalogSelectors'

export function useCatalogSearch(data: CatalogData) {
  const [params, setParams] = useSearchParams()
  const { pathname, key } = useLocation()
  const { filters: urlFilters, invalid } = readCatalogFilters(params, data)
  const catalogView = hasExplicitCatalogView(pathname, params)
  const [searchDraft, setSearchDraft] = useState<{ key: string; value: string } | null>(null)
  const pendingSearch = searchDraft?.key === key ? searchDraft.value : undefined
  const filters =
    pendingSearch === undefined ? urlFilters : { ...urlFilters, search: pendingSearch }
  const clearedFilters = clearCatalogFilters(filters, data, catalogView)
  const query = catalogSearchParams(filters, catalogView).toString()

  useEffect(() => {
    if (pendingSearch === undefined || pendingSearch === urlFilters.search) return
    const timer = window.setTimeout(() => {
      setParams(query, { replace: true, preventScrollReset: true })
    }, 200)
    return () => window.clearTimeout(timer)
  }, [key, pendingSearch, query, setParams, urlFilters.search])

  return {
    filters,
    invalid,
    results: invalid ? [] : filterExperiments(data, filters),
    hasFilters:
      invalid ||
      catalogSearchParams(filters).toString() !== catalogSearchParams(clearedFilters).toString(),
    onChange: (next: CatalogFilters) => {
      if (next.search !== filters.search) {
        setSearchDraft({ key, value: next.search })
        return
      }
      setSearchDraft(null)
      setParams(catalogSearchParams(next, catalogView), { preventScrollReset: true })
    },
    onClear: () => {
      setSearchDraft(null)
      setParams(catalogSearchParams(clearedFilters, catalogView), { preventScrollReset: true })
    },
    resultsPath: catalogResultsPath(pathname, filters, catalogView),
  }
}
