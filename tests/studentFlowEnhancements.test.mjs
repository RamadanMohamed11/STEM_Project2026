import assert from 'node:assert/strict'
import test from 'node:test'
import React from 'react'
import { MemoryRouter } from 'react-router'
import { renderToResolvedMarkup as renderToStaticMarkup } from './helpers/renderResolved.mjs'
import { createServer } from './helpers/routeTestServer.mjs'
import {
  clearStoredGradeId,
  setStoredGradeId,
} from '../src/features/curriculum/state/gradeSelection.ts'
import {
  clearStoredTermId,
  setStoredTermId,
} from '../src/features/curriculum/state/termSelection.ts'
import {
  saltDissolutionAssessment,
  saltDissolutionQuestions,
} from '../src/features/assessments/data/saltDissolutionAssessment.ts'
import { gradeAssessment } from '../src/features/assessments/lib/assessmentGrading.ts'

test('Items 3, 4, 5, 6, and 7 student journey enhancements render cleanly in English', async () => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
  })

  try {
    const { AppRoutes } = await vite.ssrLoadModule('/src/app/routes.tsx')
    const { SelectedBenchToolNote } = await vite.ssrLoadModule(
      '/src/features/simulations/components/SelectedBenchToolNote.tsx',
    )
    const { useLabSceneStore } = await vite.ssrLoadModule(
      '/src/features/simulations/state/useLabSceneStore.ts',
    )
    const { setLatestAssessmentResult, clearAllAssessmentResults } = await vite.ssrLoadModule(
      '/src/features/assessments/state/assessmentResultsStore.ts',
    )
    const { setStoredGradeId: ssrSetGrade, clearStoredGradeId: ssrClearGrade } =
      await vite.ssrLoadModule('/src/features/curriculum/state/gradeSelection.ts')
    const { setStoredTermId: ssrSetTerm, clearStoredTermId: ssrClearTerm } =
      await vite.ssrLoadModule('/src/features/curriculum/state/termSelection.ts')

    const renderRoute = async (path) =>
      await renderToStaticMarkup(
        React.createElement(
          MemoryRouter,
          { initialEntries: [path] },
          React.createElement(AppRoutes),
        ),
      )

    // Item 3: Inline First Term / Second Term selection when grade is active + Open Experiments Library
    ssrSetGrade('grade-secondary-1')
    ssrSetTerm('term-secondary-1-1')
    const gradeWithTermHtml = await renderRoute('/grades')
    assert.match(gradeWithTermHtml, /Choose Your Term for First Secondary Grade/)
    assert.match(gradeWithTermHtml, /First Term/)
    assert.match(gradeWithTermHtml, /Second Term/)
    assert.match(gradeWithTermHtml, /Open Experiments Library/)
    assert.equal(/[\u0600-\u06FF]/.test(gradeWithTermHtml), false)
    ssrClearGrade()
    ssrClearTerm()

    // Item 4: Hierarchical Experiments Library term switcher, counters, and quick 3D Lab / MCQ Quiz actions
    const libraryHtml = await renderRoute(
      '/experiments?grade=grade-secondary-1&term=term-secondary-1-1',
    )
    assert.match(libraryHtml, /Academic Term:/)
    assert.match(libraryHtml, /3D Lab/)
    assert.match(libraryHtml, /MCQ Quiz/)
    assert.equal(/[\u0600-\u06FF]/.test(libraryHtml), false)

    const catalogWithNavigatorHtml = await renderRoute('/experiments')
    assert.match(catalogWithNavigatorHtml, /Browse by Curriculum Term &amp; Units/)

    // Item 5: Experiment Details Expected Observations & Scientific Interpretation + Tool Notes + Quiz CTA
    const detailsHtml = await renderRoute('/experiments/exp-salt-water-001')
    assert.match(detailsHtml, /Expected Observations &amp; Scientific Interpretation/)
    assert.match(detailsHtml, /Open tool note for Beaker/)
    assert.match(detailsHtml, /Stage 1/)
    assert.match(detailsHtml, /Take Post-Experiment Quiz/)
    assert.equal(/[\u0600-\u06FF]/.test(detailsHtml), false)

    // Item 6: SelectedBenchToolNote renders when an apparatus item is selected on the 3D bench
    useLabSceneStore.setState({ selectedId: 'beaker', selectedIds: ['beaker'] })
    const toolNoteHtml = await renderToStaticMarkup(
      React.createElement(SelectedBenchToolNote, { selectedIdOverride: 'beaker' }),
    )
    assert.match(toolNoteHtml, /Selected tool note/)
    assert.match(toolNoteHtml, /Beaker/)
    assert.match(toolNoteHtml, /Tool Note/)
    useLabSceneStore.setState({ selectedId: null, selectedIds: [] })

    // Item 7: AnimatedEncouragementCard + Performance Level + Next Experiment on QuizResultsPage
    const answers = {}
    for (const q of saltDissolutionQuestions) {
      answers[q.id] = q.correctOptionId
    }
    const graded = gradeAssessment(saltDissolutionAssessment, answers, {
      attemptId: 'flow-attempt-1',
    })
    assert.equal(graded.ok, true)
    if (graded.ok) {
      setLatestAssessmentResult('exp-salt-water-001', graded.result)
      const quizResultsHtml = await renderRoute('/experiments/exp-salt-water-001/quiz/results')
      assert.match(quizResultsHtml, /Mastery Level · Outstanding/)
      assert.match(quizResultsHtml, /Keep Exploring Chemistry/)
      assert.match(quizResultsHtml, /Next Experiment/)
      assert.equal(/[\u0600-\u06FF]/.test(quizResultsHtml), false)
      clearAllAssessmentResults()
    }
  } finally {
    clearStoredGradeId()
    clearStoredTermId()
    await vite.close()
  }
})
