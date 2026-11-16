import {
  validateExperimentDefinition,
  type CoreExperimentDefinition,
} from '../engine/core/index.ts'
import {
  benchContainerType,
  benchSolidCapacityG,
  canPourFrom,
  isBenchLiquidContainer,
} from './benchLiquids.ts'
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
  | { kind: 'optical'; containerId: string }
  | { kind: 'burette'; containerId: string; phase: 'initial' | 'final' }
  | { kind: 'temperature'; containerId: string; phase: 'baseline' | 'final' }

export interface CalorimetryTrial {
  id: string
  label: string
  cupId: string
  stockId: string
  soluteId: string
  dissolvedId: string
  soluteG: number
  molarMass: number
  baselineStepId: string
  finalStepId: string
}

/** Immutable configuration only. Live chemistry stays in useBenchLiquidsStore. */
export interface BenchAdapterDefinition {
  kind: 'bench'
  core: CoreExperimentDefinition
  initialLayout: BenchSnapshot
  activities?: Readonly<Record<string, BenchReadingActivity>>
  initialPourMl?: number
  optics?: { sourceId: string; scatteringPerGPerMl: Readonly<Record<string, number>> }
  titration?: {
    buretteId: string
    flaskId: string
    indicatorId: string
    indicatorMl: number
    aliquotMl: number
    titrantM: number
    holdSeconds: number
    flaskLiftM: number
  }
  calorimetry?: { trials: readonly CalorimetryTrial[] }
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
  const physicalCore = getBenchCore(adapter)
  const hasContainer = (id: string) => physicalCore.chemistry.containers.some((c) => c.id === id)
  const positive = (n: number) => Number.isFinite(n) && n > 0
  if ([adapter.optics, adapter.titration, adapter.calorimetry].filter(Boolean).length > 1)
    issues.push('Use one reviewed protocol per adapter.')
  if (
    adapter.optics &&
    (!initialLayout.placedIds.includes(adapter.optics.sourceId) ||
      instanceTypeId(adapter.optics.sourceId) !== 'flashlight' ||
      Object.entries(adapter.optics.scatteringPerGPerMl).some(
        ([id, n]) =>
          !core.chemistry.substances.some((s) => s.id === id) || !Number.isFinite(n) || n < 0,
      ))
  )
    issues.push('Invalid optical source or scattering model.')
  if (adapter.titration) {
    const t = adapter.titration
    if (
      ![t.buretteId, t.flaskId, t.indicatorId].every(hasContainer) ||
      instanceTypeId(t.buretteId) !== 'burette' ||
      instanceTypeId(t.indicatorId) !== 'dropper' ||
      ![t.indicatorMl, t.aliquotMl, t.titrantM, t.holdSeconds].every(positive) ||
      !Number.isFinite(t.flaskLiftM) ||
      t.flaskLiftM < 0
    )
      issues.push('Invalid titration setup.')
  }
  if (adapter.calorimetry) {
    const trials = adapter.calorimetry.trials
    if (
      !trials.length ||
      new Set(trials.flatMap((t) => [t.cupId, t.stockId])).size !== trials.length * 2
    )
      issues.push('Calorimetry needs separate cups and stocks.')
    for (const t of trials) {
      const solid = core.chemistry.substances.find((s) => s.id === t.soluteId)
      if (
        !hasContainer(t.cupId) ||
        !hasContainer(t.stockId) ||
        instanceTypeId(t.cupId) !== 'calorimeter' ||
        !physicalCore.chemistry.containers.find((c) => c.id === t.cupId)?.thermal ||
        solid?.state !== 'solid' ||
        solid.molarMassGPerMol !== t.molarMass ||
        !core.chemistry.substances.some((s) => s.id === t.dissolvedId && s.state === 'aqueous') ||
        ![t.soluteG, t.molarMass].every(positive) ||
        adapter.activities?.[t.baselineStepId]?.kind !== 'temperature' ||
        adapter.activities?.[t.finalStepId]?.kind !== 'temperature'
      )
        issues.push(`Invalid calorimetry trial: ${t.id}`)
    }
  }
  for (const id of initialLayout.placedIds) {
    if (!core.allowedEquipment.includes(id)) issues.push(`Equipment is not allowed: ${id}`)
  }
  for (const container of core.chemistry.containers) {
    const shape = benchContainerType(instanceTypeId(container.equipmentId))
    const solidCapacity = benchSolidCapacityG(container.equipmentId)
    if (
      !(
        adapter.calorimetry &&
        container.capacity.unit === 'g' &&
        container.capacity.value === solidCapacity
      ) &&
      (!isBenchLiquidContainer(container.equipmentId) ||
        !shape ||
        container.capacity.unit !== 'mL' ||
        container.capacity.value !== shape.capacityMl ||
        container.accepts.some(
          (state) =>
            state !== 'liquid' &&
            state !== 'aqueous' &&
            !(state === 'solid' && (adapter.optics || adapter.calorimetry)),
        ))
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
  if (
    core.chemistry.substances.some(
      (s) =>
        s.state !== 'liquid' &&
        s.state !== 'aqueous' &&
        !(s.state === 'solid' && ((adapter.optics && s.suspended) || adapter.calorimetry)),
    )
  )
    issues.push('This adapter supports liquids and dissolved species only.')
  if (core.guidedSteps?.[0]?.expectedAction.kind === 'observe')
    issues.push('The first step needs a supported physical action.')
  for (const step of getBenchCore(adapter).guidedSteps ?? []) {
    const action = step.expectedAction
    if (action.kind !== 'transfer' && action.kind !== 'observe')
      issues.push(`Unsupported action: ${action.kind}`)
    if (
      action.kind === 'transfer' &&
      ((!canPourFrom(action.from) &&
        !(
          adapter.titration &&
          [adapter.titration.buretteId, adapter.titration.indicatorId].includes(action.from)
        ) &&
        !adapter.calorimetry?.trials.some(
          (t) =>
            t.stockId === action.from && t.cupId === action.to && t.soluteId === action.substanceId,
        )) ||
        !isBenchLiquidContainer(action.to))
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
    if (
      (activity.kind === 'optical' && !adapter.optics) ||
      (activity.kind === 'burette' &&
        (!adapter.titration || activity.containerId !== adapter.titration.buretteId)) ||
      (activity.kind === 'temperature' && !adapter.calorimetry)
    )
      issues.push(`Missing reading protocol: ${stepId}`)
  }
  return issues
}
