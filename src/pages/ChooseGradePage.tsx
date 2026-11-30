import { useState } from 'react'
import { ArrowRight, CalendarDays, CheckCircle2, FlaskConical, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { routePaths } from '@/app/paths'
import { Button } from '@/components/ui/Button'
import { StatusPill } from '@/components/ui/StatusPill'
import { useAuth } from '@/features/auth/authContext'
import { GradeSelectionGrid } from '@/features/curriculum/components/GradeSelectionGrid'
import { TermSelectionGrid } from '@/features/curriculum/components/TermSelectionGrid'
import { sampleGrades } from '@/features/curriculum/data/sampleCurriculum'
import {
  getGradeById,
  getStoredGradeId,
  setStoredGradeId,
} from '@/features/curriculum/state/gradeSelection'
import {
  getStoredTermId,
  getTermById,
  getTermsForGrade,
  setStoredTermId,
} from '@/features/curriculum/state/termSelection'
import { getOwnStudentProfile } from '@/features/profile/profile'
import { usePageTitle } from '@/hooks/usePageTitle'

export function ChooseGradePage() {
  usePageTitle('Choose Your Grade')
  const navigate = useNavigate()
  const { auth, state: authState } = useAuth()
  const profile = getOwnStudentProfile(authState)

  // Explicit user selection overrides profile or stored grade
  const [userSelectedGradeId, setUserSelectedGradeId] = useState<string | null>(null)
  const [userSelectedTermId, setUserSelectedTermId] = useState<string | null>(null)
  const [savingProfile, setSavingProfile] = useState(false)

  // Compute the effective selected grade
  const selectedGradeId =
    userSelectedGradeId ??
    (profile?.grade && sampleGrades.some((g) => g.id === profile.grade)
      ? profile.grade
      : getStoredGradeId())

  const selectedGrade = getGradeById(selectedGradeId)
  const availableTerms = getTermsForGrade(selectedGradeId)

  let storedTermCandidate: string | null
  try {
    storedTermCandidate = getStoredTermId()
  } catch {
    storedTermCandidate = null
  }
  const candidateTermId = userSelectedTermId ?? storedTermCandidate
  const selectedTermId = availableTerms.some((term) => term.id === candidateTermId)
    ? candidateTermId
    : null
  const selectedTerm = getTermById(selectedTermId)

  function handleSelectGrade(gradeId: string) {
    setUserSelectedGradeId(gradeId)
    setUserSelectedTermId(null)
    setStoredGradeId(gradeId)
  }

  function handleSelectTerm(termId: string) {
    if (!selectedGradeId || !availableTerms.some((term) => term.id === termId)) return
    setUserSelectedTermId(termId)
    try {
      setStoredGradeId(selectedGradeId)
      setStoredTermId(termId)
    } catch {
      /* Storage may be unavailable in private browsing; state still updates. */
    }
  }

  async function persistSelectedGrade(gradeId: string) {
    setStoredGradeId(gradeId)
    if (profile && profile.grade !== gradeId) {
      setSavingProfile(true)
      try {
        await auth.updateProfile(profile.full_name, gradeId)
      } catch {
        // Non-blocking: student can still proceed even if network fails
      } finally {
        setSavingProfile(false)
      }
    }
  }

  async function handleContinue() {
    if (!selectedGradeId) return
    await persistSelectedGrade(selectedGradeId)
    const query = new URLSearchParams({ grade: selectedGradeId })
    if (selectedTermId) query.set('term', selectedTermId)
    navigate(`${routePaths.terms}?${query}`)
  }

  async function handleOpenExperimentsLibrary() {
    if (!selectedGradeId || !selectedTermId) return
    await persistSelectedGrade(selectedGradeId)
    try {
      setStoredTermId(selectedTermId)
    } catch {
      /* Navigation query carries the selected term. */
    }
    navigate(
      `${routePaths.experiments}?${new URLSearchParams({
        grade: selectedGradeId,
        term: selectedTermId,
      })}`,
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 sm:space-y-10">
      {/* Page Header */}
      <div className="animate-fade-in-up">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal">
            STEM Virtual Lab · Curriculum
          </p>
          <StatusPill tone="info" dot>
            Demonstration curriculum
          </StatusPill>
        </div>

        <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
          Choose Your Grade
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/75 sm:text-base">
          Select your school grade to find the right chemistry experiments. You can change your
          selection at any time.
        </p>
      </div>

      {/* Selected Grade Feedback Banner */}
      {selectedGrade && (
        <div
          role="status"
          className="animate-slide-in-right flex items-center gap-3 rounded-xl border border-teal/20 bg-teal-soft/80 p-4 text-xs text-teal-dark shadow-xs sm:text-sm"
        >
          <CheckCircle2
            size={18}
            className="shrink-0 text-teal animate-scale-in"
            aria-hidden="true"
          />
          <span>
            You have selected <strong className="text-navy">{selectedGrade.title}</strong>
            {selectedTerm ? (
              <>
                {' '}
                · <strong className="text-navy">{selectedTerm.title}</strong>. Open your experiments
                library below.
              </>
            ) : (
              '. Now choose First Term or Second Term below to view your scheduled experiments.'
            )}
          </span>
        </div>
      )}

      {/* 3-Grade Options Grid */}
      <section aria-label="Available grades">
        <GradeSelectionGrid
          grades={sampleGrades}
          selectedGradeId={selectedGradeId}
          onSelectGrade={handleSelectGrade}
        />
      </section>

      {/* Immediate Inline Academic Term Selection once a Grade is chosen */}
      {selectedGrade && availableTerms.length > 0 && (
        <section
          aria-labelledby="inline-term-selection-heading"
          className="animate-fade-in-up space-y-5 rounded-2xl border border-line-strong/45 bg-gradient-to-br from-white via-white to-teal-soft/45 p-5 shadow-card sm:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-teal">
                <CalendarDays size={14} aria-hidden="true" />
                <span>Step 2 · Select Academic Term</span>
              </p>
              <h2
                id="inline-term-selection-heading"
                className="text-xl font-bold tracking-tight text-navy sm:text-2xl"
              >
                Choose Your Term for {selectedGrade.title}
              </h2>
              <p className="text-xs leading-relaxed text-slate sm:text-sm">
                Select <strong>First Term</strong> or <strong>Second Term</strong> to jump straight
                into the units, lessons, and chemistry experiments for {selectedGrade.title}.
              </p>
            </div>
            <StatusPill tone={selectedTerm ? 'ready' : 'info'} dot>
              {selectedTerm ? `${selectedTerm.title} Selected` : 'Select a Term'}
            </StatusPill>
          </div>

          <TermSelectionGrid
            terms={availableTerms}
            selectedTermId={selectedTermId}
            onSelectTerm={handleSelectTerm}
          />
        </section>
      )}

      {/* Action Footer & Navigation */}
      <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-line bg-white p-5 shadow-card sm:flex-row sm:p-7">
        <div>
          <p className="text-sm font-semibold text-navy">
            {selectedGrade && selectedTerm
              ? `Ready to explore ${selectedGrade.title} · ${selectedTerm.title}`
              : selectedGrade
                ? `Ready to explore ${selectedGrade.title}`
                : 'Please choose a grade'}
          </p>
          <p className="mt-0.5 text-xs text-slate">
            {selectedGrade && selectedTerm
              ? 'Open the Experiments Library organized by curriculum units and lessons.'
              : selectedGrade
                ? 'Pick First Term or Second Term above, or open the dedicated term overview page.'
                : 'Select one of the three secondary grades above to continue.'}
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          {selectedGradeId && selectedTermId && (
            <Button
              type="button"
              size="lg"
              disabled={savingProfile}
              onClick={handleOpenExperimentsLibrary}
              icon={<FlaskConical size={18} aria-hidden="true" />}
              className="w-full sm:w-auto"
            >
              {savingProfile ? 'Saving...' : 'Open Experiments Library'}
            </Button>
          )}
          {selectedGradeId ? (
            <Button
              type="button"
              variant={selectedTermId ? 'secondary' : 'primary'}
              size="lg"
              disabled={savingProfile}
              onClick={handleContinue}
              icon={<ArrowRight size={18} aria-hidden="true" />}
              className="w-full sm:w-auto"
            >
              {savingProfile ? 'Saving...' : 'Continue to Term Selection'}
            </Button>
          ) : (
            <Button
              type="button"
              disabled
              size="lg"
              icon={<ArrowRight size={18} aria-hidden="true" />}
              className="w-full sm:w-auto"
            >
              Continue to Term Selection
            </Button>
          )}
        </div>
      </div>

      {/* Secondary Helper Links */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4 text-xs text-slate">
        <p>
          Looking for a specific term?{' '}
          <Link
            to={routePaths.terms}
            className="inline-flex min-h-11 items-center font-semibold text-teal-dark transition-colors hover:underline focus-visible:outline-teal"
          >
            Browse all terms directly
          </Link>
        </p>

        <Link
          to={routePaths.safety}
          className="inline-flex min-h-11 items-center font-semibold text-teal-dark transition-colors hover:underline focus-visible:outline-teal"
        >
          Review Laboratory Safety
        </Link>
      </div>

      {/* Educational Context Note */}
      <div className="rounded-xl border border-line bg-canvas p-4 text-xs leading-relaxed text-ink/70">
        <div className="flex items-start gap-2.5">
          <Sparkles size={16} className="mt-0.5 shrink-0 text-teal" aria-hidden="true" />
          <p>
            <strong className="text-navy">Flexible Learning:</strong> You are not locked into one
            grade. Students can freely switch grades and revisit earlier laboratory activities
            whenever needed.
          </p>
        </div>
      </div>
    </div>
  )
}
