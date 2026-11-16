import type { Experiment } from '../../../types/experiment.ts'
import { getCoreExperiment, resolveLaboratorySimulation } from './simulationRegistry.ts'

/** Content conflicts recorded in SCIENCE_REVIEW.md; neither prototype is a playable adapter. */
const identityConflicts: Readonly<Record<string, string>> = {
  'exp-heat-dissolution-006':
    'The core describes crystallization, while the catalog describes calorimetry.',
  'exp-oxides-009':
    'The core describes carbonate and acid, while the catalog describes oxide comparisons.',
}

export function getExperimentReadiness(experiment: Experiment) {
  const simulation = resolveLaboratorySimulation(experiment)
  const core = getCoreExperiment(experiment.id)
  const conflict = identityConflicts[experiment.id]
  return {
    experimentId: experiment.id,
    title: experiment.title,
    declaredStatus: experiment.status,
    status: simulation ? ('demo' as const) : ('planned' as const),
    canStart: Boolean(simulation),
    stage: simulation
      ? ('ready' as const)
      : conflict
        ? ('identity-conflict' as const)
        : core
          ? ('definition-only' as const)
          : ('planned' as const),
    coreTitle: core?.title ?? null,
    reason: simulation
      ? 'A matching workflow and 3D workspace are registered.'
      : (conflict ??
        (core
          ? 'An engine definition exists, but its laboratory adapter is not integrated.'
          : 'No integrated simulation is registered.')),
  }
}

export const canStartExperiment = (experiment: Experiment) =>
  getExperimentReadiness(experiment).canStart
export const getExperimentAvailability = (experiment: Experiment) =>
  getExperimentReadiness(experiment).status
