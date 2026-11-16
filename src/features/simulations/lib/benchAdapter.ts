import {
  validateExperimentDefinition,
  type CoreExperimentDefinition,
} from '../engine/core/index.ts'
import { benchContainerType, canPourFrom, isBenchLiquidContainer } from './benchLiquids.ts'
import { instanceTypeId } from '../three/sceneConfig.ts'
import type { BenchSnapshot } from '../state/useLabSceneStore.ts'
import { isValidBenchLayout } from './labSessionSnapshot.ts'
import { indicatorNames, type IndicatorId } from './indicators.ts'

export type BenchReadingActivity =
  | {
      kind: 'volume'
      containerId: string
      graduationMl: number
      incrementMl: number
      toleranceMl: number
    }
  | { kind: 'indicator'; containerId: string; indicatorId: IndicatorId }

/** Immutable configuration only. Live chemistry stays in useBenchLiquidsStore. */
export interface BenchAdapterDefinition {
  kind: 'bench'
  core: CoreExperimentDefinition
  initialLayout: BenchSnapshot
  activities?: Readonly<Record<string, BenchReadingActivity>>
  initialPourMl?: number
}

const projected = new WeakMap<BenchAdapterDefinition, CoreExperimentDefinition>()
/** Logical science IDs stay stable; only the boundary maps them onto rendered instances. */
export function getBenchCore(adapter: BenchAdapterDefinition): CoreExperimentDefinition {
  const cached = projected.get(adapter)
  if (cached) return cached
  const core = adapter.core
  const physical = (id: string) =>
    core.chemistry.containers.find((c) => c.id === id)?.equipmentId ?? id
  const criteria = (items: CoreExperimentDefinition['successCriteria']) =>
    items.map((c) => ({ ...c, containerId: physical(c.containerId) }))
  const result: CoreExperimentDefinition = {
    ...core,
    chemistry: {
      ...core.chemistry,
      containers: core.chemistry.containers.map((c) => ({ ...c, id: physical(c.id) })),
    },
    guidedSteps: core.guidedSteps?.map((s) => ({
      ...s,
      completeWhen: criteria(s.completeWhen),
      expectedAction:
        s.expectedAction.kind === 'transfer'
          ? {
              ...s.expectedAction,
              from: physical(s.expectedAction.from),
              to: physical(s.expectedAction.to),
            }
          : s.expectedAction.kind === 'observe'
            ? s.expectedAction
            : { ...s.expectedAction, containerId: physical(s.expectedAction.containerId) },
    })),
    successCriteria: criteria(core.successCriteria),
  }
  projected.set(adapter, result)
  return result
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
    const shape = benchContainerType(instanceTypeId(container.equipmentId))
    if (
      !isBenchLiquidContainer(container.equipmentId) ||
      !shape ||
      container.capacity.unit !== 'mL' ||
      container.capacity.value !== shape.capacityMl ||
      container.accepts.some((state) => state !== 'liquid' && state !== 'aqueous')
    )
      issues.push(`No compatible liquid-vessel adapter: ${container.id}`)
    if (!initialLayout.placedIds.includes(container.equipmentId))
      issues.push(`Container is not placed: ${container.id}`)
  }
  if (
    new Set(core.chemistry.containers.map((c) => c.equipmentId)).size !==
    core.chemistry.containers.length
  )
    issues.push('Container models must be unique.')
  // Solid transfer, gas apparatus, taps and stirring need their own reviewed interaction adapters.
  if (core.chemistry.substances.some((s) => s.state !== 'liquid' && s.state !== 'aqueous'))
    issues.push('This adapter supports liquids and dissolved species only.')
  if (core.guidedSteps?.[0]?.expectedAction.kind === 'observe')
    issues.push('The first step needs a supported physical action.')
  for (const step of getBenchCore(adapter).guidedSteps ?? []) {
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
  for (const [stepId, activity] of Object.entries(adapter.activities ?? {})) {
    if (
      core.guidedSteps?.find((s) => s.id === stepId)?.expectedAction.kind !== 'observe' ||
      !getBenchCore(adapter).chemistry.containers.some((c) => c.id === activity.containerId)
    )
      issues.push(`Invalid reading activity: ${stepId}`)
    if (
      activity.kind === 'volume' &&
      ![activity.graduationMl, activity.incrementMl, activity.toleranceMl].every(
        (n) => Number.isFinite(n) && n > 0,
      )
    )
      issues.push(`Invalid scale: ${stepId}`)
    if (activity.kind === 'indicator' && !Object.hasOwn(indicatorNames, activity.indicatorId))
      issues.push(`Invalid indicator: ${stepId}`)
  }
  return issues
}
