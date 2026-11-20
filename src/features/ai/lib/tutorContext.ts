import { clipLabState } from './aiTutorClient.ts'

export type TutorSurface =
  { surface: 'details' } | { surface: 'lab'; stageId?: string; completed?: boolean }

const detailsQuestions = [
  'What is the main idea of this experiment?',
  'Which safety precautions matter most here?',
  'What should I expect to observe?',
] as const

/** Keyed by simulation definition stage ids; unknown stages fall back to general questions. */
const labQuestions: Record<string, readonly string[]> = {
  setup: [
    'What is each tool on the bench used for?',
    'Why do I need eye protection for this experiment?',
    'What could go wrong in this experiment?',
  ],
  measurement: [
    'How do I read a graduated cylinder accurately?',
    'Why do we tare the balance before weighing?',
    'Why do measurements need to be precise?',
  ],
  procedure: [
    'Why does stirring help the solid dissolve?',
    'What is happening to the particles right now?',
    'Is this a physical or a chemical change?',
  ],
  observation: [
    'Why can’t I see the solid any more?',
    'How can I prove the substance is still there?',
    'What would happen if I added much more solid?',
  ],
  review: [
    'Can you summarize what this experiment showed?',
    'How is this used in everyday life?',
    'What mistakes could change the result?',
  ],
}

const labFallback = [
  'What should I do next?',
  'Why is this step important?',
  'What is happening in the beaker?',
] as const

export function getSuggestedQuestions(context: TutorSurface): readonly string[] {
  if (context.surface === 'details') return detailsQuestions
  if (context.completed) return labQuestions.review
  return (context.stageId && labQuestions[context.stageId]) || labFallback
}

export interface LabStateInput {
  mode?: 'guided' | 'free'
  stageTitle?: string
  stepTitle?: string
  stepInstruction?: string
  statusNote?: string
  stepNumber: number
  totalSteps: number
  completed: boolean
  placedEquipment: readonly string[]
  liquids: Readonly<Record<string, number>>
  substances: Readonly<Record<string, number>>
  measurements: Readonly<Record<string, number | null>>
  recordedReadings?: readonly string[]
  visibleReadings?: readonly string[]
}

export const STEP_HELP_QUESTION =
  'What should I check in this step? Give me one hint based on my virtual lab setup and readings, and explain why it helps. Tell me if something is missing. Help me check my work without giving away an unrecorded measurement.'

function humanize(key: string) {
  return key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+(Ml|G)$/i, '')
    .trim()
    .toLowerCase()
}

function round(value: number) {
  return Math.round(value * 10) / 10
}

/** Short plain-text summary of the live lab, sent as data (never instructions) to the tutor. */
export function summarizeLabState(input: LabStateInput) {
  const parts: string[] = []
  parts.push(
    input.completed
      ? 'Experiment completed.'
      : input.mode === 'free'
        ? 'Free mode. Guided steps are paused.'
        : `Step ${input.stepNumber} of ${input.totalSteps}${input.stepTitle ? `: ${input.stepTitle}` : ''}.`,
  )
  if (!input.completed && input.mode !== 'free') {
    if (input.stageTitle) parts.push(`Stage: ${input.stageTitle}.`)
    if (input.stepInstruction)
      parts.push(`Current instruction: ${oneLine(input.stepInstruction, 260)}`)
  }
  if (input.statusNote) parts.push(`Bench feedback: ${oneLine(input.statusNote, 180)}`)
  if (input.recordedReadings?.length)
    parts.push(`Recently recorded: ${oneLine(input.recordedReadings.join('; '), 170)}.`)
  parts.push(
    input.placedEquipment.length
      ? `On the bench: ${oneLine(input.placedEquipment.join(', '), 190)}.`
      : 'No equipment on the bench yet.',
  )
  if (input.visibleReadings?.length)
    parts.push(`On-screen readings: ${oneLine(input.visibleReadings.join('; '), 200)}.`)
  const liquids = Object.entries(input.liquids).filter(([, ml]) => ml > 0)
  if (liquids.length)
    parts.push(`Water: ${liquids.map(([id, ml]) => `${humanize(id)} ${round(ml)} mL`).join(', ')}.`)
  const solids = Object.entries(input.substances).filter(([, g]) => g > 0)
  if (solids.length)
    parts.push(
      `Sodium chloride: ${solids.map(([id, g]) => `${humanize(id)} ${round(g)} g`).join(', ')}.`,
    )
  const recorded = Object.entries(input.measurements).filter(
    (entry): entry is [string, number] => typeof entry[1] === 'number',
  )
  if (recorded.length)
    parts.push(
      `Recorded: ${recorded
        .map(([id, value]) => `${humanize(id)} ${round(value)} ${/ml$/i.test(id) ? 'mL' : 'g'}`)
        .join(', ')}.`,
    )
  return clipLabState(parts.join(' ')) ?? ''
}

const MAX_PROMPT_CHARS = 2000

function oneLine(text: string, max: number) {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean
}

/** Fixed "Explain this" prompts. Only titles/observations from our own data are inserted. */
export function buildExplainPrompt(
  request:
    | { kind: 'stage'; stageTitle: string; experimentTitle: string }
    | { kind: 'observation'; observation: string; experimentTitle: string },
) {
  const prompt =
    request.kind === 'stage'
      ? `Explain what happens in the "${oneLine(request.stageTitle, 120)}" stage of "${oneLine(request.experimentTitle, 160)}". Keep it short and focus on the science a secondary student needs.`
      : `Explain the observed change in "${oneLine(request.experimentTitle, 160)}": ${oneLine(request.observation, 1200)}. Explain why it happens at the particle level and whether it is a physical or chemical change.`
  return oneLine(prompt, MAX_PROMPT_CHARS)
}
