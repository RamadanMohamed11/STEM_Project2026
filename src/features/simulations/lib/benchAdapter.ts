import {
  validateExperimentDefinition,
  type CoreExperimentDefinition,
} from '../engine/core/index.ts'
import { benchContainerType, canPourFrom, isBenchLiquidContainer } from './benchLiquids.ts'
import { instanceTypeId } from '../three/sceneConfig.ts'
import type { BenchSnapshot } from '../state/useLabSceneStore.ts'
import { isValidBenchLayout } from './labSessionSnapshot.ts'

/** Immutable configuration only. Live chemistry stays in useBenchLiquidsStore. */
export interface BenchAdapterDefinition {
  kind: 'bench'
  core: CoreExperimentDefinition
  initialLayout: BenchSnapshot
}

/** Capabilities deliberately narrow: unsupported prototypes cannot become playable by a status edit. */
export function validateBenchAdapter(adapter: BenchAdapterDefinition): string[] {
  const { core, initialLayout } = adapter
  const issues = validateExperimentDefinition(core).map(
    (issue) => `${issue.path}: ${issue.message}`,
  )
  if (!isValidBenchLayout(initialLayout)) issues.push('Invalid initial equipment layout.')
  if (!core.guidedSteps?.length) issues.push('No guided actions are defined.')
  if (!core.successCriteria.length) issues.push('No verified success criteria are defined.')
  for (const id of initialLayout.placedIds) {
    if (!core.allowedEquipment.includes(id)) issues.push(`Equipment is not allowed: ${id}`)
  }
  for (const container of core.chemistry.containers) {
    const shape = benchContainerType(instanceTypeId(container.id))
    if (
      !isBenchLiquidContainer(container.id) ||
      container.equipmentId !== container.id ||
      !shape ||
      container.capacity.unit !== 'mL' ||
      container.capacity.value !== shape.capacityMl ||
      container.accepts.some((state) => state !== 'liquid' && state !== 'aqueous')
    )
      issues.push(`No compatible liquid-vessel adapter: ${container.id}`)
    if (!initialLayout.placedIds.includes(container.id))
      issues.push(`Container is not placed: ${container.id}`)
  }
  // Solid transfer, gas apparatus, taps and stirring need their own reviewed interaction adapters.
  if (core.chemistry.substances.some((s) => s.state !== 'liquid' && s.state !== 'aqueous'))
    issues.push('This adapter supports liquids and dissolved species only.')
  if (core.guidedSteps?.[0]?.expectedAction.kind === 'observe')
    issues.push('The first step needs a supported physical action.')
  for (const step of core.guidedSteps ?? []) {
    const action = step.expectedAction
    if (action.kind !== 'transfer' && action.kind !== 'observe')
      issues.push(`Unsupported action: ${action.kind}`)
    if (
      action.kind === 'transfer' &&
      (!canPourFrom(action.from) || !isBenchLiquidContainer(action.to))
    )
      issues.push(`Unsupported transfer in ${step.id}`)
    if (!step.completeWhen.length) issues.push(`No state criteria in ${step.id}`)
  }
  return issues
}
