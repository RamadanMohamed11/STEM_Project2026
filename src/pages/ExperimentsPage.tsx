import { useMemo } from 'react'
import { Bookmark, CalendarDays, LayoutGrid, Library } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { routePaths } from '@/app/paths'
import { PageHeader } from '@/components/layout/PageHeader'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { StatusPill } from '@/components/ui/StatusPill'
import { CurriculumExperimentsLibrary } from '@/features/curriculum/components/CurriculumExperimentsLibrary'
import { resolveCurriculumContext } from '@/features/curriculum/lib/curriculumBrowser'
import { getAvailableGrades, getTermsForGrade } from '@/features/curriculum/lib/curriculumSelectors'
import { getStoredGradeId } from '@/features/curriculum/state/gradeSelection'
import { getStoredTermId } from '@/features/curriculum/state/termSelection'
import { useStudentCurriculumData } from '@/features/curriculum/state/useStudentCurriculumData'
import { ExperimentCatalog } from '@/features/experiments/components/ExperimentCatalog'
import { hasExplicitCatalogView } from '@/features/experiments/lib/catalogUrlState'
import { usePageTitle } from '@/hooks/usePageTitle'
import type { CurriculumData } from '@/types/curriculum'

function safeStoredContext(): { gradeId: string | null; termId: string | null } {
  try {
    return { gradeId: getStoredGradeId(), termId: getStoredTermId() }
  } catch {
    return { gradeId: null, termId: null }
  }
}

export interface ExperimentsPageProps {
  curriculumData?: CurriculumData
}

function FavoritesLink() {
  return (
    <ButtonLink to={routePaths.favorites} variant="secondary" size="sm">
      <Bookmark size={16} aria-hidden="true" />
      Favorites
    </ButtonLink>
  )
}

export function ExperimentsPage({ curriculumData }: ExperimentsPageProps = {}) {
  const [params] = useSearchParams()
  const { data: activeCurriculum } = useStudentCurriculumData(curriculumData)
  const stored = safeStoredContext()

  const gradeParam = params.get('grade')
  const termParam = params.get('term')
  const catalogView = hasExplicitCatalogView(routePaths.experiments, params)

  // Detect whether specific catalog filter parameters are active (search, category, status, specific unit, specific lesson)
  const hasCatalogFilters =
    params.has('search') ||
    params.has('q') ||
    params.has('category') ||
    params.has('status') ||
    params.has('unit') ||
    params.has('lesson') ||
    catalogView

  // When grade and term query parameters are provided, resolve curriculum context
  const activeContext = useMemo(() => {
    if (!gradeParam) return null
    const resolved = resolveCurriculumContext(activeCurriculum, gradeParam, termParam)
    return resolved.grade && resolved.term && !resolved.invalid ? resolved : null
  }, [activeCurriculum, gradeParam, termParam])

  // Resolve stored curriculum context for quick jump helper when visiting catalog directly
  const storedContext = useMemo(() => {
    if (!stored.gradeId || !stored.termId) return null
    const resolved = resolveCurriculumContext(activeCurriculum, stored.gradeId, stored.termId)
    return resolved.grade && resolved.term && !resolved.invalid ? resolved : null
  }, [activeCurriculum, stored.gradeId, stored.termId])

  // Show the curriculum library layout if grade and term are selected and no granular catalog search filters are engaged
  const showCurriculumLibrary = Boolean(activeContext && !hasCatalogFilters)
  const curriculumGrades = useMemo(() => getAvailableGrades(activeCurriculum), [activeCurriculum])

  usePageTitle(
    showCurriculumLibrary
      ? `${activeContext?.grade?.title ?? 'Experiments Library'}`
      : 'Experiments',
  )

  if (showCurriculumLibrary && activeContext?.grade && activeContext?.term) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate">
            Curriculum Structure View
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <FavoritesLink />
            <Link
              to={`${routePaths.experiments}?${new URLSearchParams({
                grade: activeContext.grade.id,
                term: activeContext.term.id,
                view: 'catalog',
              })}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 text-xs font-semibold text-navy shadow-xs transition-colors hover:bg-canvas focus-visible:outline-teal"
            >
              <LayoutGrid size={14} aria-hidden="true" />
              <span>Catalog View</span>
            </Link>
          </div>
        </div>

        <CurriculumExperimentsLibrary
          grade={activeContext.grade}
          term={activeContext.term}
          curriculumData={activeCurriculum}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Explore / Science Experiments"
        title="Experiment catalog"
        description="Browse science experiments, search by topic, and try our interactive 3D virtual laboratory."
        action={
          <div className="flex flex-wrap items-center gap-3">
            <StatusPill tone="info" dot>
              Sample Collection
            </StatusPill>
            <FavoritesLink />
          </div>
        }
      />

      {/* Helper prompt when an active curriculum grade and term are stored */}
      {storedContext && !gradeParam && (
        <aside
          aria-label="Active curriculum context"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal/20 bg-teal-soft/60 p-4 text-sm text-navy"
        >
          <div className="flex items-center gap-2">
            <Library size={18} className="text-teal shrink-0" aria-hidden="true" />
            <span>
              Organized for your syllabus:{' '}
              <strong>
                {storedContext.grade?.title} · {storedContext.term?.title}
              </strong>
            </span>
          </div>
          <ButtonLink
            to={`${routePaths.experiments}?${new URLSearchParams({
              grade: storedContext.grade?.id ?? '',
              term: storedContext.term?.id ?? '',
            })}`}
            variant="secondary"
            size="sm"
          >
            Open Curriculum Library
          </ButtonLink>
        </aside>
      )}

      {/* Quick Syllabus Hierarchy Navigator (Grade -> Term -> Units -> Lessons) */}
      {!hasCatalogFilters && curriculumGrades.length > 0 && (
        <section
          aria-label="Browse experiments by academic grade and term"
          className="rounded-2xl border border-line bg-white p-4 shadow-xs sm:p-5"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-teal">
              <CalendarDays size={15} aria-hidden="true" />
              <span>Browse by Curriculum Term &amp; Units</span>
            </div>
            <p className="text-xs text-slate">
              Open any secondary grade and term to view units, lessons, and assigned experiments.
            </p>
          </div>
          <div className="mt-3.5 grid gap-3 sm:grid-cols-3">
            {curriculumGrades.map((gradeItem) => {
              const gradeTerms = getTermsForGrade(activeCurriculum, gradeItem.id)
              return (
                <div
                  key={gradeItem.id}
                  className="rounded-xl border border-line bg-canvas/55 p-3 space-y-2"
                >
                  <p className="text-xs font-bold text-navy">{gradeItem.title}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {gradeTerms.map((termItem) => {
                      const isStoredMatch =
                        storedContext?.grade?.id === gradeItem.id &&
                        storedContext?.term?.id === termItem.id
                      return (
                        <Link
                          key={termItem.id}
                          to={`${routePaths.experiments}?${new URLSearchParams({
                            grade: gradeItem.id,
                            term: termItem.id,
                          })}`}
                          className={`inline-flex min-h-8 items-center rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-teal ${
                            isStoredMatch
                              ? 'bg-teal text-white shadow-xs'
                              : 'border border-line bg-white text-teal-dark hover:border-teal/40 hover:bg-teal-soft/50'
                          }`}
                        >
                          {termItem.title}
                        </Link>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Return to curriculum library link when grade/term are present but catalog view was toggled */}
      {activeContext && catalogView && (
        <aside
          aria-label="Return to curriculum library"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal/20 bg-teal-soft/60 p-4 text-sm text-navy"
        >
          <div className="flex items-center gap-2">
            <Library size={18} className="text-teal shrink-0" aria-hidden="true" />
            <span>
              Viewing catalog for{' '}
              <strong>
                {activeContext.grade?.title} · {activeContext.term?.title}
              </strong>
            </span>
          </div>
          <ButtonLink
            to={`${routePaths.experiments}?${new URLSearchParams({
              grade: activeContext.grade?.id ?? '',
              term: activeContext.term?.id ?? '',
            })}`}
            variant="secondary"
            size="sm"
          >
            Back to Curriculum Library
          </ButtonLink>
        </aside>
      )}

      <ExperimentCatalog />
    </div>
  )
}
