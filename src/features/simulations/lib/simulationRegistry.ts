import { esterificationBenchAdapter } from '../data/esterificationBenchAdapter.ts'
import { organicAssayBenchAdapter } from '../data/organicAssayBenchAdapter.ts'
import { chlorideElectrolysisBenchAdapter } from '../data/chlorideElectrolysisBenchAdapter.ts'
import { daniellBenchAdapter } from '../data/daniellBenchAdapter.ts'
import { equilibriumBenchAdapter } from '../data/equilibriumBenchAdapter.ts'
import { carbonateTitrationBenchAdapter } from '../data/carbonateTitrationBenchAdapter.ts'
import { cationsBenchAdapter } from '../data/cationsBenchAdapter.ts'
import { anionsBenchAdapter } from '../data/anionsBenchAdapter.ts'
import { catalysisBenchAdapter } from '../data/catalysisBenchAdapter.ts'
import { ammoniaBenchAdapter } from '../data/ammoniaBenchAdapter.ts'
import { titrationBenchAdapter } from '../data/titrationBenchAdapter.ts'
import { sodiumBenchAdapter } from '../data/sodiumBenchAdapter.ts'
import { conductivityBenchAdapter } from '../data/conductivityBenchAdapter.ts'
import { neutralizationBenchAdapter } from '../data/neutralizationBenchAdapter.ts'
import { flameBenchAdapter } from '../data/flameBenchAdapter.ts'
import { oxideBenchAdapter } from '../data/oxideBenchAdapter.ts'
import { displacementBenchAdapter } from '../data/displacementBenchAdapter.ts'
import { calorimetryBenchAdapter } from '../data/calorimetryBenchAdapter.ts'
import { colloidsBenchAdapter } from '../data/colloidsBenchAdapter.ts'
import { volumeBenchAdapter } from '../data/volumeBenchAdapter.ts'
import { phBenchAdapter } from '../data/phBenchAdapter.ts'
import { saltExperimentDefinition } from '../data/saltExperimentDefinition.ts'
import { saltCoreExperiment } from '../data/saltCoreDefinition.ts'
import { l11CoreExperiments } from '../data/experiments/index.ts'
import {
  validateExperimentDefinition,
  type CoreExperimentDefinition,
  type DefinitionIssue,
} from '../engine/core/index.ts'
import type { ExperimentWorkflowDefinition } from '../engine/workflowTypes.ts'
import { getLaboratoryPresentation } from './workspaceSelectors.ts'
import type { Experiment } from '../../../types/experiment.ts'
import { validateBenchAdapter, type BenchAdapterDefinition } from './benchAdapter.ts'

/**
 * L1 registry: experiments are registered as data. Each entry pairs the generic engine
 * definition (`core`) with the guided workflow and UI adapter currently used by the 3D lab.
 */
export interface SimulationRegistryEntry {
  core: CoreExperimentDefinition
  workflow: ExperimentWorkflowDefinition
}

/** UI adapters the 3D laboratory can render today. More are added with L2–L9. */
export const SUPPORTED_UI_ADAPTERS: readonly ExperimentWorkflowDefinition['chemistryEngine'][] = [
  'salt-dissolution',
]

const entries: readonly SimulationRegistryEntry[] = [
  { core: saltCoreExperiment, workflow: saltExperimentDefinition },
]

const registry = new Map(entries.map((entry) => [entry.core.experimentId, entry]))

/** Definition problems found at load; a registration with issues is never playable. */
export const registryIssues: ReadonlyMap<string, readonly DefinitionIssue[]> = new Map(
  entries.map((entry) => {
    const issues: DefinitionIssue[] = [...validateExperimentDefinition(entry.core)]
    if (entry.workflow.experimentId !== entry.core.experimentId)
      issues.push({
        path: 'workflow.experimentId',
        message: 'Workflow and core experiment ids differ.',
      })
    if (!SUPPORTED_UI_ADAPTERS.includes(entry.workflow.chemistryEngine))
      issues.push({ path: 'workflow.chemistryEngine', message: 'No UI adapter for this engine.' })
    return [entry.core.experimentId, issues]
  }),
)

export function getRegisteredExperimentIds() {
  return [
    ...[...registry.keys()].filter((id) => (registryIssues.get(id)?.length ?? 0) === 0),
    ...benchAdapters
      .filter((adapter) => validateBenchAdapter(adapter).length === 0)
      .map((adapter) => adapter.core.experimentId),
  ]
}

// Reviewed production adapters only; development fixtures and core-only prototypes stay out.
const benchAdapters: readonly BenchAdapterDefinition[] = [
  volumeBenchAdapter,
  phBenchAdapter,
  colloidsBenchAdapter,
  titrationBenchAdapter,
  calorimetryBenchAdapter,
  neutralizationBenchAdapter,
  flameBenchAdapter,
  oxideBenchAdapter,
  displacementBenchAdapter,
  conductivityBenchAdapter,
  sodiumBenchAdapter,
  ammoniaBenchAdapter,
  catalysisBenchAdapter,
  anionsBenchAdapter,
  cationsBenchAdapter,
  carbonateTitrationBenchAdapter,
  equilibriumBenchAdapter,
  daniellBenchAdapter,
  chlorideElectrolysisBenchAdapter,
  organicAssayBenchAdapter,
  esterificationBenchAdapter,
]

export function isBenchAdapterForExperiment(
  experiment: Experiment,
  adapter: BenchAdapterDefinition,
) {
  return (
    experiment.status === 'demo' &&
    experiment.id === adapter.core.experimentId &&
    validateBenchAdapter(adapter).length === 0
  )
}

export function resolveBenchSimulation(experiment: Experiment | undefined) {
  if (!experiment) return undefined
  return benchAdapters.find((adapter) => isBenchAdapterForExperiment(experiment, adapter))
}

/** Discriminated integration boundary; legacy salt consumers keep their existing contract. */
export function resolveLaboratorySimulation(experiment: Experiment | undefined) {
  const salt = resolveSimulation(experiment)
  if (salt) return { kind: 'salt' as const, simulation: salt }
  const bench = resolveBenchSimulation(experiment)
  if (bench) return { kind: 'bench' as const, simulation: bench }
  return undefined
}

/** Register only implemented, valid definitions. A presentation alone is not a playable experiment. */
export function resolveSimulation(experiment: Experiment | undefined) {
  if (experiment?.status !== 'demo') return undefined
  const entry = registry.get(experiment.id)
  if (!entry || (registryIssues.get(experiment.id)?.length ?? 0) > 0) return undefined
  const presentation = getLaboratoryPresentation(experiment.id)
  if (!presentation || presentation.experimentId !== entry.workflow.experimentId) return undefined
  return { definition: entry.workflow, presentation, core: entry.core }
}

export type SimulationRegistration = NonNullable<ReturnType<typeof resolveSimulation>>

/** Stable compatibility alias, independent of catalog ordering or future available entries. */
export const previewExperimentId = saltExperimentDefinition.experimentId

/** All generic core experiment definitions available to the data-driven engine (L1 + L11). */
export const allCoreExperiments: readonly CoreExperimentDefinition[] = [
  saltCoreExperiment,
  ...l11CoreExperiments.filter(
    (def) => !['exp-heat-dissolution-006', 'exp-oxides-009'].includes(def.experimentId),
  ),
  calorimetryBenchAdapter.core,
  volumeBenchAdapter.core,
  phBenchAdapter.core,
  colloidsBenchAdapter.core,
  neutralizationBenchAdapter.core,
  oxideBenchAdapter.core,
  displacementBenchAdapter.core,
  conductivityBenchAdapter.core,
  ammoniaBenchAdapter.core,
  catalysisBenchAdapter.core,
  cationsBenchAdapter.core,
  carbonateTitrationBenchAdapter.core,
  equilibriumBenchAdapter.core,
  daniellBenchAdapter.core,
  chlorideElectrolysisBenchAdapter.core,
  organicAssayBenchAdapter.core,
  esterificationBenchAdapter.core,
]

export const coreExperimentRegistry: ReadonlyMap<string, CoreExperimentDefinition> = new Map(
  allCoreExperiments.map((def) => [def.experimentId, def]),
)

export function getCoreExperiment(experimentId: string): CoreExperimentDefinition | undefined {
  return coreExperimentRegistry.get(experimentId)
}
