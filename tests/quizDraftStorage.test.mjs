import assert from 'node:assert/strict'
import test from 'node:test'
import { saltDissolutionAssessment as assessment } from '../src/features/assessments/data/saltDissolutionAssessment.ts'
import { getOrderedAssessmentQuestions } from '../src/features/assessments/lib/assessmentSelectors.ts'
import {
  clearQuizDraft,
  getQuizDraftKey,
  readQuizDraft,
  saveQuizDraft,
} from '../src/features/assessments/state/quizDraftStorage.ts'

test('quiz drafts restore valid selections and stay isolated by student, catalog, and version', () => {
  const storage = new Map()
  const original = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
  })

  try {
    const questions = getOrderedAssessmentQuestions(assessment)
    const [first, second] = questions
    const keyFor = (user, source) =>
      getQuizDraftKey(
        { status: 'authenticated', user: { id: user } },
        assessment.experimentId,
        source,
      )
    const key = keyFor('first', 'published')
    saveQuizDraft(key, assessment, questions, {
      answers: { [first.id]: first.options[0].id, [second.id]: 'invalid-option' },
      currentQuestionIndex: 1,
    })
    assert.deepEqual(readQuizDraft(key, assessment, questions), {
      answers: { [first.id]: first.options[0].id },
      currentQuestionIndex: 1,
    })
    assert.equal(readQuizDraft(keyFor('second', 'published'), assessment, questions), null)
    assert.equal(readQuizDraft(keyFor('first', 'sample'), assessment, questions), null)
    assert.equal(readQuizDraft(key, { ...assessment, version: 'new-version' }, questions), null)
    clearQuizDraft(key)
    assert.equal(readQuizDraft(key, assessment, questions), null)

    storage.set(key, '{malformed')
    assert.equal(readQuizDraft(key, assessment, questions), null)
  } finally {
    if (original) Object.defineProperty(globalThis, 'sessionStorage', original)
    else delete globalThis.sessionStorage
  }
})
