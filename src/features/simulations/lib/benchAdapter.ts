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
import { mapGasApparatus } from '../engine/core/gasApparatus.ts'
import { mapGasOutlets } from '../engine/core/gasCollection.ts'
import { mapElectrochemicalCell } from '../engine/core/electrochemistry.ts'

export type BenchReadingActivity =
  | { kind: 'ester-reading'; containerId: string }
  | { kind: 'assay-reading'; containerId: string; test: 'water' | 'carbon' }
  | {
      kind: 'cell-reading'
      containerId: string
      phase: 'positive' | 'negative' | 'isolated' | 'deposit' | 'left-deposit' | 'right-deposit'
    }
  | { kind: 'complex-reading'; containerId: string }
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
  | { kind: 'flame'; containerId: string; sampleId: string }
  | { kind: 'phase'; containerId: string; trialId: string }
  | { kind: 'conductivity'; containerId: string }
  | { kind: 'precipitate'; containerId: string }
  | { kind: 'gas-pair'; containerId: string; secondContainerId: string; phase: 'initial' | 'final' }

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
  esterification?: { vesselId: string; bathId: string; ruleId: string }
  organicAssay?: {
    generatorId: string
    dryerId: string
    receiverId: string
    stockId: string
    supportId: string
    moistureId: string
    carbonateId: string
  }
  electrochemical?: { instrumentId: string; minimumDepositMg: number }
  equilibrium?: { vesselId: string; ruleId: string }
  precipitation?: {
    reagentId: string
    reagentSubstanceId: string
    solids: readonly { substanceId: string; colorCode: number }[]
    doses: Readonly<Record<string, number>>
  }
  kinetics?: {
    controlId: string
    catalysedId: string
    controlSyringeId: string
    catalysedSyringeId: string
    catalystStockId: string
    catalystId: string
    catalystG: number
    minimumSeconds: number
  }
  ammonia?: {
    generatorId: string
    dryerId: string
    collectorId: string
    reservoirId: string
    chargeId: string
    indicatorId: string
    burnerId: string
  }
  sodium?: {
    vesselId: string
    stockId: string
    toolId: string
    shieldId: string
    indicatorId: string
    grams: number
  }
  conductivity?: {
    apparatusId: string
    waterId: string
    wasteId: string
    voltageRms: number
    cellConstantPerCm: number
    sampleIds: readonly string[]
  }
  kind: 'bench'
  core: CoreExperimentDefinition
  initialLayout: BenchSnapshot
  activities?: Readonly<Record<string, BenchReadingActivity>>
  initialPourMl?: number
  optics?: { sourceId: string; scatteringPerGPerMl: Readonly<Record<string, number>> }
  titration?: {
    indicatorKind?: 'phenolphthalein' | 'methyl-orange'
    indicatorSubstanceId?: string
    carbonateStandardM?: number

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
  neutralization?: {
    cupId: string
    acidId: string
    baseId: string
    volumeMl: number
    baselineStepId: string
    baseBaselineStepId: string
    finalStepId: string
    productId: string
    molarMass: number
  }
  flame?: {
    burnerId: string
    loopId: string
    wasteId: string
    exposureSeconds: number
    samples: readonly {
      id: string
      label: string
      stockId: string
      substanceId: string
      grams: number
      colorCode: number
      color: string
      colorName: string
    }[]
  }
  displacement?: {
    solventId: string
    trials: readonly {
      id: string
      label: string
      halideStockId: string
      halogenStockId: string
      sampleId: string
      halogenId: string
      halideId: string
      halideMl: number
      reagentMl: number
      solventMl: number
    }[]
    species: readonly {
      aqueousId: string
      organicId: string
      colorCode: number
      color: string
      colorName: string
    }[]
  }
  transferAmountsMl?: Readonly<Record<string, number>>
  oxideComparison?: boolean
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
      ...(core.chemistry.electrochemicalCell
        ? {
            electrochemicalCell: mapElectrochemicalCell(
              core.chemistry.electrochemicalCell,
              physical,
            ),
          }
        : {}),
      ...(core.chemistry.gasOutlets
        ? { gasOutlets: mapGasOutlets(core.chemistry.gasOutlets, physical) }
        : {}),
      reactions: core.chemistry.reactions.map((r) => ({
        ...r,
        ...(r.conditions?.containerIds
          ? {
              conditions: {
                ...r.conditions,
                containerIds: r.conditions.containerIds.map(physical),
              },
            }
          : {}),
      })),
      ...(core.chemistry.gasApparatus
        ? { gasApparatus: mapGasApparatus(core.chemistry.gasApparatus, physical) }
        : {}),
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
  if (
    [
      adapter.equilibrium,
      adapter.esterification,
      adapter.organicAssay,
      adapter.electrochemical,
      adapter.optics,
      adapter.titration,
      adapter.calorimetry,
      adapter.neutralization,
      adapter.flame,
      adapter.displacement,
      adapter.oxideComparison,
      adapter.conductivity,
      adapter.sodium,
      adapter.ammonia,
      adapter.kinetics,
      adapter.precipitation,
    ].filter(Boolean).length > 1
  )
    issues.push('Use one reviewed protocol per adapter.')
  if (adapter.organicAssay) {
    const a = adapter.organicAssay
    const ids = [a.generatorId, a.dryerId, a.receiverId, a.stockId]
    const outlets = physicalCore.chemistry.gasOutlets
    if (
      !ids.every(hasContainer) ||
      new Set(ids).size !== 4 ||
      !initialLayout.placedIds.includes(a.supportId) ||
      !core.chemistry.trackReleasedGas ||
      outlets?.length !== 2 ||
      outlets[0].from !== a.generatorId ||
      outlets[0].to !== a.dryerId ||
      outlets[1].from !== a.dryerId ||
      outlets[1].to !== a.receiverId ||
      !outlets.every((o) => o.passThroughSpecies) ||
      ![a.moistureId, a.carbonateId].every((id) =>
        core.chemistry.substances.some((s) => s.id === id && s.state === 'solid'),
      )
    )
      issues.push('Invalid connected gas test setup.')
  }
  if (adapter.electrochemical) {
    const cell = physicalCore.chemistry.electrochemicalCell
    if (
      !cell ||
      !(
        cell.kind === 'daniell' ? [cell.zincId, cell.copperId, cell.bridgeId] : [cell.vesselId]
      ).every(hasContainer) ||
      !positive(adapter.electrochemical.minimumDepositMg) ||
      !initialLayout.placedIds.includes(adapter.electrochemical.instrumentId)
    )
      issues.push('Invalid electrochemical setup.')
  }
  if (adapter.equilibrium) {
    const { vesselId, ruleId } = adapter.equilibrium
    const rule = physicalCore.chemistry.reactions.find((r) => r.id === ruleId)
    if (
      !hasContainer(vesselId) ||
      !rule?.equilibriumPerMolar ||
      !rule.conditions?.containerIds?.includes(vesselId)
    )
      issues.push('Invalid reversible sample setup.')
  }
  if (adapter.esterification) {
    const { vesselId, bathId, ruleId } = adapter.esterification
    const rule = physicalCore.chemistry.reactions.find((r) => r.id === ruleId)
    if (
      !hasContainer(vesselId) ||
      !initialLayout.placedIds.includes(bathId) ||
      instanceTypeId(bathId) !== 'water-bath' ||
      !rule?.equilibriumMoleRatio ||
      !rule.conditions?.requiresHeating ||
      !rule.conditions.containerIds?.includes(vesselId)
    )
      issues.push('Invalid water bath equilibrium setup.')
  }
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
  if (
    adapter.titration?.carbonateStandardM !== undefined &&
    (!positive(adapter.titration.carbonateStandardM) ||
      adapter.titration.indicatorKind !== 'methyl-orange' ||
      !core.chemistry.carbonateSystem ||
      !core.chemistry.substances.some((s) => s.id === adapter.titration?.indicatorSubstanceId))
  )
    issues.push('Invalid carbonate titration configuration.')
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
  if (adapter.neutralization) {
    const n = adapter.neutralization
    const product = core.chemistry.substances.find((s) => s.id === n.productId)
    if (
      new Set([n.cupId, n.acidId, n.baseId]).size !== 3 ||
      ![n.cupId, n.acidId, n.baseId].every(hasContainer) ||
      instanceTypeId(n.cupId) !== 'calorimeter' ||
      !physicalCore.chemistry.containers.find((c) => c.id === n.cupId)?.thermal ||
      ![n.volumeMl, n.molarMass].every(positive) ||
      product?.molarMassGPerMol !== n.molarMass ||
      ![
        [n.baselineStepId, n.cupId],
        [n.baseBaselineStepId, n.baseId],
        [n.finalStepId, n.cupId],
      ].every(
        ([step, id]) =>
          adapter.activities?.[step]?.kind === 'temperature' &&
          adapter.activities[step].containerId === id,
      )
    )
      issues.push('Invalid neutralization setup.')
  }
  if (adapter.flame) {
    const f = adapter.flame
    if (
      !positive(f.exposureSeconds) ||
      instanceTypeId(f.burnerId) !== 'bunsen-burner' ||
      !initialLayout.placedIds.includes(f.burnerId) ||
      instanceTypeId(f.loopId) !== 'platinum-wire' ||
      ![f.loopId, f.wasteId].every(hasContainer) ||
      !f.samples.length ||
      new Set([f.loopId, f.wasteId, ...f.samples.map((s) => s.stockId)]).size !==
        f.samples.length + 2 ||
      new Set(f.samples.map((s) => s.id)).size !== f.samples.length
    )
      issues.push('Invalid flame test setup.')
    for (const s of f.samples) {
      if (
        !hasContainer(s.stockId) ||
        !positive(s.grams) ||
        s.grams > (benchSolidCapacityG(f.loopId) ?? 0) ||
        core.chemistry.substances.find((x) => x.id === s.substanceId)?.state !== 'solid' ||
        ![1, 2, 3, 4].includes(s.colorCode) ||
        !s.colorName ||
        !/^#[a-f0-9]{6}$/i.test(s.color) ||
        !Object.values(adapter.activities ?? {}).some(
          (a) => a.kind === 'flame' && a.sampleId === s.id && a.containerId === f.loopId,
        )
      )
        issues.push(`Invalid flame sample: ${s.id}`)
    }
  }
  if (adapter.displacement) {
    const d = adapter.displacement
    if (
      !hasContainer(d.solventId) ||
      !d.trials.length ||
      !d.species.length ||
      new Set(d.trials.map((t) => t.id)).size !== d.trials.length ||
      new Set(d.trials.map((t) => t.sampleId)).size !== d.trials.length ||
      new Set(d.species.flatMap((s) => [s.aqueousId, s.organicId])).size !== d.species.length * 2
    )
      issues.push('Invalid displacement setup.')
    for (const s of d.species) {
      if (
        core.chemistry.substances.find((x) => x.id === s.aqueousId)?.state !== 'aqueous' ||
        core.chemistry.substances.find((x) => x.id === s.organicId)?.state !== 'dissolved' ||
        !core.chemistry.processes.some(
          (p) =>
            p.kind === 'partition' && p.aqueousId === s.aqueousId && p.organicId === s.organicId,
        ) ||
        ![1, 2, 3].includes(s.colorCode) ||
        !s.colorName ||
        !/^#[a-f0-9]{6}$/i.test(s.color)
      )
        issues.push(`Invalid halogen phase pair: ${s.aqueousId}`)
    }
    for (const t of d.trials) {
      if (
        new Set([t.sampleId, t.halideStockId, t.halogenStockId, d.solventId]).size !== 4 ||
        ![t.sampleId, t.halideStockId, t.halogenStockId].every(hasContainer) ||
        ![t.halideMl, t.reagentMl, t.solventMl].every(positive) ||
        !d.species.some((s) => s.aqueousId === t.halogenId + '-aq') ||
        !core.chemistry.substances.some((s) => s.id === t.halideId && s.state === 'aqueous') ||
        !Object.values(adapter.activities ?? {}).some(
          (a) => a.kind === 'phase' && a.trialId === t.id && a.containerId === t.sampleId,
        )
      )
        issues.push(`Invalid displacement trial: ${t.id}`)
    }
  }
  for (const [id, ml] of Object.entries(adapter.transferAmountsMl ?? {})) {
    if (
      !positive(ml) ||
      core.guidedSteps?.find((s) => s.id === id)?.expectedAction.kind !== 'transfer'
    )
      issues.push(`Invalid transfer amount: ${id}`)
  }
  if (adapter.conductivity) {
    const c = adapter.conductivity
    if (
      instanceTypeId(c.apparatusId) !== 'conductivity-apparatus' ||
      !initialLayout.placedIds.includes(c.apparatusId) ||
      ![c.waterId, c.wasteId, ...c.sampleIds].every(hasContainer) ||
      !positive(c.voltageRms) ||
      c.voltageRms > 2 ||
      !positive(c.cellConstantPerCm) ||
      new Set(c.sampleIds).size !== c.sampleIds.length
    )
      issues.push('Invalid low-voltage conductivity setup.')
  }
  if (adapter.sodium) {
    const n = adapter.sodium
    if (
      ![n.vesselId, n.stockId, n.toolId, n.indicatorId].every(hasContainer) ||
      instanceTypeId(n.toolId) !== 'tongs' ||
      instanceTypeId(n.shieldId) !== 'safety-shield' ||
      !initialLayout.placedIds.includes(n.shieldId) ||
      n.grams !== 0.05 ||
      !core.chemistry.trackReleasedGas
    )
      issues.push('Invalid shielded sodium setup.')
  }
  if (adapter.ammonia) {
    const a = adapter.ammonia,
      g = physicalCore.chemistry.gasApparatus
    if (
      !g ||
      ![a.generatorId, a.dryerId, a.collectorId, a.reservoirId, a.chargeId, a.indicatorId].every(
        hasContainer,
      ) ||
      g.generatorId !== a.generatorId ||
      g.dryerId !== a.dryerId ||
      g.collectorId !== a.collectorId ||
      g.reservoirId !== a.reservoirId ||
      instanceTypeId(a.collectorId) !== 'round-bottom-flask' ||
      !initialLayout.placedIds.includes(a.burnerId)
    )
      issues.push('Invalid ammonia apparatus integration.')
  }
  if (adapter.precipitation) {
    const p = adapter.precipitation
    if (
      !hasContainer(p.reagentId) ||
      instanceTypeId(p.reagentId) !== 'dropper' ||
      !core.chemistry.substances.some(
        (s) => s.id === p.reagentSubstanceId && s.state === 'aqueous',
      ) ||
      !p.solids.length ||
      p.solids.some(
        (s) =>
          ![1, 2, 3, 4].includes(s.colorCode) ||
          !core.chemistry.substances.some((v) => v.id === s.substanceId && v.state === 'solid'),
      ) ||
      !Object.entries(p.doses).length ||
      Object.entries(p.doses).some(
        ([id, ml]) =>
          !positive(ml) ||
          ml > 1 ||
          !getBenchCore(adapter).guidedSteps?.some(
            (s) =>
              s.id === id &&
              s.expectedAction.kind === 'transfer' &&
              s.expectedAction.from === p.reagentId,
          ),
      )
    )
      issues.push('Invalid precipitation protocol.')
  }
  if (adapter.kinetics) {
    const k = adapter.kinetics
    if (
      ![
        k.controlId,
        k.catalysedId,
        k.controlSyringeId,
        k.catalysedSyringeId,
        k.catalystStockId,
      ].every(hasContainer) ||
      !positive(k.catalystG) ||
      !positive(k.minimumSeconds) ||
      physicalCore.chemistry.gasOutlets?.length !== 2
    )
      issues.push('Invalid catalyst comparison setup.')
  }
  for (const id of initialLayout.placedIds) {
    if (!core.allowedEquipment.includes(id)) issues.push(`Equipment is not allowed: ${id}`)
  }
  for (const container of core.chemistry.containers) {
    const shape = benchContainerType(instanceTypeId(container.equipmentId))
    const solidCapacity = benchSolidCapacityG(container.equipmentId)
    if (
      !(
        (adapter.calorimetry ||
          adapter.flame ||
          adapter.sodium ||
          adapter.ammonia ||
          adapter.kinetics) &&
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
            !(
              state === 'solid' &&
              (adapter.optics ||
                adapter.calorimetry ||
                adapter.flame ||
                adapter.oxideComparison ||
                adapter.sodium ||
                adapter.ammonia ||
                adapter.kinetics ||
                adapter.organicAssay ||
                adapter.electrochemical ||
                adapter.precipitation)
            ) &&
            !(state === 'dissolved' && adapter.displacement) &&
            !(
              state === 'gas' &&
              (adapter.sodium ||
                adapter.ammonia ||
                adapter.kinetics ||
                adapter.organicAssay ||
                adapter.titration?.carbonateStandardM)
            ),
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
        !(s.state === 'dissolved' && adapter.displacement) &&
        !(
          s.state === 'solid' &&
          (((adapter.optics || adapter.oxideComparison) && s.suspended) ||
            adapter.calorimetry ||
            adapter.flame ||
            adapter.sodium ||
            adapter.ammonia ||
            adapter.kinetics ||
            adapter.organicAssay ||
            adapter.electrochemical ||
            adapter.precipitation)
        ) &&
        !(
          s.state === 'gas' &&
          (adapter.sodium ||
            adapter.ammonia ||
            adapter.kinetics ||
            adapter.organicAssay ||
            adapter.electrochemical ||
            adapter.titration?.carbonateStandardM)
        ),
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
          adapter.precipitation &&
          action.from === adapter.precipitation.reagentId &&
          !!adapter.precipitation.doses[step.id]
        ) &&
        !(
          adapter.titration &&
          [adapter.titration.buretteId, adapter.titration.indicatorId].includes(action.from)
        ) &&
        !(
          adapter.displacement &&
          adapter.displacement.trials.some(
            (t) => t.halogenStockId === action.from && t.sampleId === action.to,
          )
        ) &&
        !(
          adapter.flame &&
          benchSolidCapacityG(action.from) !== null &&
          benchSolidCapacityG(action.to) !== null
        ) &&
        !(
          adapter.ammonia &&
          [adapter.ammonia.chargeId, adapter.ammonia.indicatorId].includes(action.from)
        ) &&
        !(
          adapter.kinetics &&
          action.from === adapter.kinetics.catalystStockId &&
          action.to === adapter.kinetics.catalysedId &&
          action.substanceId === adapter.kinetics.catalystId
        ) &&
        !adapter.calorimetry?.trials.some(
          (t) =>
            t.stockId === action.from && t.cupId === action.to && t.soluteId === action.substanceId,
        ) &&
        !(
          adapter.sodium &&
          [adapter.sodium.stockId, adapter.sodium.toolId, adapter.sodium.indicatorId].includes(
            action.from,
          )
        )) ||
        (!isBenchLiquidContainer(action.to) &&
          !((adapter.flame || adapter.sodium) && benchSolidCapacityG(action.to) !== null)))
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
      (activity.kind === 'assay-reading' &&
        activity.containerId !==
          (activity.test === 'water'
            ? adapter.organicAssay?.dryerId
            : adapter.organicAssay?.receiverId)) ||
      (activity.kind === 'cell-reading' &&
        (!adapter.electrochemical ||
          activity.phase.endsWith('-deposit') !==
            (core.chemistry.electrochemicalCell?.kind === 'chloride'))) ||
      (activity.kind === 'complex-reading' &&
        activity.containerId !== adapter.equilibrium?.vesselId) ||
      (activity.kind === 'ester-reading' &&
        activity.containerId !== adapter.esterification?.vesselId) ||
      (activity.kind === 'burette' &&
        (!adapter.titration || activity.containerId !== adapter.titration.buretteId)) ||
      (activity.kind === 'temperature' &&
        !adapter.calorimetry &&
        !adapter.neutralization &&
        !adapter.sodium) ||
      (activity.kind === 'precipitate' && !adapter.precipitation) ||
      (activity.kind === 'flame' && !adapter.flame) ||
      (activity.kind === 'phase' && !adapter.displacement) ||
      (activity.kind === 'gas-pair' &&
        (!adapter.kinetics || !hasContainer(activity.secondContainerId))) ||
      (activity.kind === 'conductivity' &&
        !adapter.conductivity?.sampleIds.includes(activity.containerId))
    )
      issues.push(`Missing reading protocol: ${stepId}`)
  }
  return issues
}
