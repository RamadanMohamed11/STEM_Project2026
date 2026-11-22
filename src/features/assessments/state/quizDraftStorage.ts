import type { AuthSnapshot } from '../../auth/authService.ts'
import type {
  ExperimentAssessmentDefinition,
  MultipleChoiceQuestion,
} from '../../../types/assessment.ts'

interface QuizDraft {
  answers: Record<string, string>
  currentQuestionIndex: number
}

export function getQuizDraftKey(
  auth: AuthSnapshot,
  experimentId: string,
  source: 'sample' | 'published',
): string | undefined {
  if (auth.status === 'loading') return undefined
  const owner = auth.user ? `user:${auth.user.id}` : 'guest'
  return `stem-virtual-lab:quiz-draft:v1:${owner}:${experimentId}:${source}`
}

export function readQuizDraft(
  key: string,
  assessment: ExperimentAssessmentDefinition,
  questions: readonly MultipleChoiceQuestion[],
): QuizDraft | null {
  try {
    const stored = sessionStorage.getItem(key)
    if (!stored) return null
    const draft = JSON.parse(stored)
    if (draft?.assessmentId !== assessment.id || draft?.version !== assessment.version) return null

    // Only keep answers that are still valid for this assessment.
    const answers = Object.fromEntries(
      questions.flatMap((question) => {
        const answer = draft.answers?.[question.id]
        return question.options.some((option) => option.id === answer)
          ? [[question.id, answer]]
          : []
      }),
    )
    const currentQuestionIndex = Math.max(
      0,
      questions.findIndex((question) => question.id === draft.questionId),
    )
    return { answers, currentQuestionIndex }
  } catch {
    return null
  }
}

export function saveQuizDraft(
  key: string,
  assessment: ExperimentAssessmentDefinition,
  questions: readonly MultipleChoiceQuestion[],
  draft: QuizDraft,
): void {
  if (!Object.keys(draft.answers).length && draft.currentQuestionIndex === 0) {
    clearQuizDraft(key)
    return
  }
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({
        assessmentId: assessment.id,
        version: assessment.version,
        questionId: questions[draft.currentQuestionIndex]?.id,
        answers: draft.answers,
      }),
    )
  } catch {
    // Keep working in memory when browser storage is unavailable.
  }
}

export function clearQuizDraft(key: string | undefined): void {
  if (!key) return
  try {
    sessionStorage.removeItem(key)
  } catch {
    // Keep working in memory when browser storage is unavailable.
  }
}
