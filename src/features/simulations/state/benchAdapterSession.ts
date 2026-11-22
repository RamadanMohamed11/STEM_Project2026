import { readGasVolumeMl } from '../engine/core/gasCollection.ts'
import {
  evaluateCriteria,
  readVolumeMl,
  readTemperatureC,
  readPh,
  readMassG,
  type LabState,
} from '../engine/core/index.ts'
import { useLabReadinessStore } from '../../safety/state/useLabReadinessStore.ts'
import { gasPressureKpa, freshGasApparatus } from '../engine/core/gasApparatus.ts'
import { withContents } from '../engine/core/state.ts'
import { binaryEquilibrium, liquidEquilibrium } from '../engine/core/equilibrium.ts'
import {
  chlorideReactantMoles,
  chlorineGasId,
  daniellPotential,
  loadedDaniellCurrent,
  type ElectricalDrive,
} from '../engine/core/electrochemistry.ts'
import {
  getBenchCore,
  validateBenchAdapter,
  type BenchAdapterDefinition,
} from '../lib/benchAdapter.ts'
import {
  isValidBenchLayout,
  isValidPracticeBench,
  isValidMeasurementLog,
  isValidLabSafety,
  labSessionKey,
  type LabSessionSnapshot,
} from '../lib/labSessionSnapshot.ts'
import { useBenchLiquidsStore as bench } from './useBenchLiquidsStore.ts'
import { useLabSceneStore as scene } from './useLabSceneStore.ts'
import { useLabSafetyStore as safety } from './useLabSafetyStore.ts'
import { useMeasurementLogStore as log, stopwatchSeconds } from './useMeasurementLogStore.ts'
import { useParticleViewStore } from './useParticleViewStore.ts'
import { useReactionEffectsStore } from './useReactionEffectsStore.ts'
import { publishBenchMilestone } from './labSessionEvents.ts'
import {
  labSessionPersistence,
  captureLabSession,
  applyLabSession,
} from './labSessionPersistence.ts'

import { indicatorResult, type IndicatorId } from '../lib/indicators.ts'
import { phaseObservation, FLAME_COLORS } from '../lib/protocolObservations.ts'
import {
  freshCircuit,
  solutionConductivity,
  type ConductivityCircuit,
} from '../lib/conductivity.ts'
import { getVesselFill } from '../three/models/library/modelSpecs.ts'
import {
  opticalObservation,
  freshLight,
  sameBenchContents,
  type LightState,
} from '../lib/opticalObservation.ts'
import {
  checkBenchReading,
  readingInstrument,
  readingQuantity,
  type ReadingCommand,
} from '../lib/benchReading.ts'

type Evidence = {
  stepId: string
  kind: 'transfer' | 'observe'
  readingId?: string
  pairedReadingId?: string
}
type CellControl = 'electrodes' | 'bridge' | 'leads' | 'swap' | 'power'
const freshCellControls = () => ({
  immersed: false,
  bridgeSeated: false,
  leadsConnected: false,
  swapped: false,
  running: false,
})
interface BenchAdapterSnapshot {
  schemaVersion: 2 | 3 | 4 | 5 | 6 | 7
  kind: 'bench-adapter'
  experimentId: string
  definitionId: string
  definitionVersion: string
  evidence: Evidence[]
  resumeIssue: boolean
  auxiliary?: {
    assayConnected?: boolean
    gasConnected?: boolean
    catalystAddedS?: number | null
    circuit?: ConductivityCircuit
    flameExposureS?: number
    flameExposureStep?: string
    light: LightState
    valveOpen?: boolean
    endpointSinceS?: number | null
    lidOpenIds?: readonly string[]
  }
  scene: LabSessionSnapshot['scene']
  bench: LabSessionSnapshot['bench']
  safety: LabSessionSnapshot['safety']
  measurements: LabSessionSnapshot['measurements']
}
type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem' | 'removeItem'>
const storage = (): Storage | undefined => {
  try {
    return typeof sessionStorage === 'undefined' ? undefined : sessionStorage
  } catch {
    return undefined
  }
}

export function decodeBenchAdapterSession(
  json: string | null,
  adapter: BenchAdapterDefinition,
): BenchAdapterSnapshot | null {
  try {
    if (!json || json.length > 2_000_000) return null
    const s: BenchAdapterSnapshot = JSON.parse(json)
    const core = getBenchCore(adapter)
    if (
      !s ||
      s.kind !== 'bench-adapter' ||
      (adapter.organicAssay &&
        (s.schemaVersion < 7 || typeof s.auxiliary?.assayConnected !== 'boolean')) ||
      (adapter.kinetics &&
        (s.schemaVersion < 7 ||
          typeof s.auxiliary?.gasConnected !== 'boolean' ||
          !(
            s.auxiliary.catalystAddedS === null ||
            (Number.isFinite(s.auxiliary.catalystAddedS) &&
              Number(s.auxiliary.catalystAddedS) >= 0 &&
              Number(s.auxiliary.catalystAddedS) <= s.bench?.lab?.timeS)
          ))) ||
      (adapter.ammonia && s.schemaVersion < 6) ||
      ![2, 3, 4, 5, 6, 7].includes(s.schemaVersion) ||
      (adapter.conductivity &&
        (s.schemaVersion < 5 ||
          !s.auxiliary?.circuit ||
          !['connected', 'powered', 'immersed', 'clean'].every(
            (k) => typeof s.auxiliary!.circuit![k as keyof ConductivityCircuit] === 'boolean',
          ) ||
          !(
            s.auxiliary.circuit.targetId === '' ||
            adapter.conductivity.sampleIds.includes(s.auxiliary.circuit.targetId)
          ))) ||
      (s.schemaVersion < 4 &&
        !!(
          adapter.flame ||
          adapter.neutralization ||
          adapter.displacement ||
          adapter.oxideComparison
        )) ||
      (adapter.flame &&
        (!Number.isFinite(s.auxiliary?.flameExposureS) ||
          Number(s.auxiliary?.flameExposureS) < 0 ||
          Number(s.auxiliary?.flameExposureS) > adapter.flame.exposureSeconds ||
          typeof s.auxiliary?.flameExposureStep !== 'string' ||
          (s.auxiliary.flameExposureStep !== '' &&
            !core.guidedSteps?.some((step) => step.id === s.auxiliary!.flameExposureStep)))) ||
      (s.schemaVersion === 2 && !!(adapter.optics || adapter.titration || adapter.calorimetry)) ||
      (s.schemaVersion >= 3 &&
        (!s.auxiliary?.light ||
          typeof s.auxiliary.light.on !== 'boolean' ||
          !['through', 'above'].includes(s.auxiliary.light.alignment) ||
          (s.auxiliary.light.targetId !== '' &&
            !core.chemistry.containers.some((c) => c.id === s.auxiliary!.light.targetId)))) ||
      s.experimentId !== core.experimentId ||
      s.definitionId !== core.id ||
      s.definitionVersion !== core.version ||
      (adapter.titration &&
        (typeof s.auxiliary?.valveOpen !== 'boolean' ||
          !(
            s.auxiliary.endpointSinceS === null ||
            (Number.isFinite(s.auxiliary.endpointSinceS) &&
              Number(s.auxiliary.endpointSinceS) >= 0 &&
              Number(s.auxiliary.endpointSinceS) <= s.bench?.lab?.timeS)
          ))) ||
      (adapter.calorimetry &&
        (!Array.isArray(s.auxiliary?.lidOpenIds) ||
          new Set(s.auxiliary.lidOpenIds).size !== s.auxiliary.lidOpenIds.length ||
          !s.auxiliary.lidOpenIds.every((id) =>
            adapter.calorimetry!.trials.some((t) => t.cupId === id),
          ))) ||
      typeof s.resumeIssue !== 'boolean' ||
      !Array.isArray(s.evidence) ||
      s.evidence.length > (core.guidedSteps?.length ?? 0) ||
      !s.evidence.every(
        (e, i) =>
          e?.stepId === core.guidedSteps?.[i].id &&
          e.kind === core.guidedSteps[i].expectedAction.kind,
      ) ||
      !isValidBenchLayout(s.scene) ||
      !s.scene.placedIds.every((id) => core.allowedEquipment.includes(id)) ||
      !isValidPracticeBench(s.bench, s.scene.placedIds, {
        ...core.chemistry,
        containers: core.chemistry.containers.filter((c) => s.scene.placedIds.includes(c.id)),
      }) ||
      !isValidLabSafety(s.safety) ||
      !isValidMeasurementLog(s.measurements)
    )
      return null
    if (
      s.evidence.some((e) => {
        const activity = adapter.activities?.[e.stepId]
        return (
          activity &&
          !s.measurements.rows.some(
            (r) =>
              r.id === e.readingId &&
              r.targetId === activity.containerId &&
              r.instrument === readingInstrument(activity),
          )
        )
      })
    )
      return null
    if (
      s.evidence.some((e) => {
        const activity = adapter.activities?.[e.stepId],
          row = s.measurements.rows.find((r) => r.id === e.readingId)
        if (activity?.kind === 'flame')
          return (
            row?.value !==
            adapter.flame?.samples.find((sample) => sample.id === activity.sampleId)?.colorCode
          )
        if (activity?.kind === 'cell-reading') {
          if (!row) return true
          if (activity.phase === 'positive') return row.value <= 0
          if (activity.phase === 'negative') return row.value >= 0
          if (activity.phase.endsWith('deposit'))
            return row.value < (adapter.electrochemical?.minimumDepositMg ?? Infinity) - 0.0051
        }
        if (activity?.kind === 'assay-reading')
          return row?.value !== (activity.test === 'water' ? 1 : 2)
        if (activity?.kind === 'gas-pair') {
          const paired = s.measurements.rows.find((r) => r.id === e.pairedReadingId)
          return (
            !row ||
            !paired ||
            paired.targetId !== activity.secondContainerId ||
            paired.instrument !== 'gas-syringe' ||
            row.modelTimeS === undefined ||
            row.modelTimeS !== paired.modelTimeS ||
            row.modelTimeS > s.bench.lab.timeS
          )
        }
        if (activity?.kind === 'phase' && !s.resumeIssue) {
          const actual = phaseObservation(adapter, s.bench.lab, activity.containerId)
          return (
            !actual?.ready || row?.value !== actual.colorCode + (actual.reactionOccurred ? 10 : 0)
          )
        }
        return false
      })
    )
      return null
    if (
      s.evidence.length === core.guidedSteps?.length &&
      !evaluateCriteria(core.chemistry, s.bench.lab, core.successCriteria)
    )
      return null
    return s
  } catch {
    return null
  }
}

/** Only the existing bench store owns live chemistry. This service owns workflow evidence/navigation. */
export function createBenchAdapterSession(
  adapter: BenchAdapterDefinition,
  getStorage: () => Storage | undefined = storage,
) {
  const issues = validateBenchAdapter(adapter)
  if (issues.length) throw new Error(`Unsupported laboratory adapter: ${issues.join(' ')}`)
  const core = getBenchCore(adapter)
  let evidence: Evidence[] = []
  let checkpoint: BenchAdapterSnapshot | null = null
  let active = false
  let resumeIssue = false
  let restored = false
  let light = freshLight()
  let circuit = freshCircuit()
  let cellControls = freshCellControls()
  let assayConnected = false
  let assayHeating = false
  let bathHeating = false
  let gasConnected = true,
    catalystAddedS: number | null = null
  let gasCapture: {
    first: number
    second: number
    timeS: number
    phase: 'initial' | 'final'
  } | null = null
  let rinsing = false
  let flameExposureS = 0,
    flameExposureStep = ''
  let valveOpen = false
  let endpointSinceS: number | null = null
  let tapReceipt: { from: string; to: string; beforeMl: number; guided: boolean } | null = null
  let message = ''
  let timer: ReturnType<typeof setTimeout> | undefined
  let lastWrite = 0
  let disposers: (() => void)[] = []
  let pending: {
    from: string
    to: string
    before: Record<string, number>
    sourceBefore: Record<string, number>
    guided: boolean
  } | null = null
  let freeLab: LabState | null = null
  const listeners = new Set<() => void>()
  let paperTest: { id: string; contents: string } | null = null
  let revision = 0
  let reportedSteps = 0
  let reportedCompletion = false
  const publish = () => {
    if (matches()) {
      const newlyCompleted = !reportedCompletion && completed()
      if (evidence.length > reportedSteps || newlyCompleted) {
        reportedSteps = evidence.length
        reportedCompletion ||= newlyCompleted
        publishBenchMilestone({
          core,
          steps: reportedSteps,
          completed: reportedCompletion,
          kind: 'validated',
        })
      }
    }
    revision++
    for (const listener of listeners) listener()
  }
  const matches = () => active && bench.getState().configuration === core.chemistry
  const completed = () =>
    matches() &&
    evidence.length === core.guidedSteps?.length &&
    !resumeIssue &&
    (!adapter.ammonia || bench.getState().lit.length === 0) &&
    (!adapter.flame ||
      (!bench.getState().lit.includes(adapter.flame.burnerId) &&
        (bench.getState().lab.containers[adapter.flame.loopId]?.temperatureC ?? 0) < 50)) &&
    evaluateCriteria(core.chemistry, bench.getState().lab, core.successCriteria) &&
    evidence.every(
      (e) =>
        !adapter.activities?.[e.stepId] ||
        (log.getState().rows.some((r) => r.id === e.readingId) &&
          (adapter.activities[e.stepId].kind !== 'gas-pair' ||
            log.getState().rows.some((r) => r.id === e.pairedReadingId))),
    )
  const capture = (): BenchAdapterSnapshot => {
    const b = bench.getState(),
      s = scene.getState(),
      m = log.getState(),
      a = safety.getState()
    const layout = s.dragStart ?? s
    return {
      schemaVersion: 7,
      auxiliary: {
        ...(adapter.organicAssay ? { assayConnected } : {}),
        circuit: { ...circuit },
        gasConnected,
        catalystAddedS,
        light: { ...light },
        valveOpen,
        endpointSinceS,
        lidOpenIds: b.lidOpenIds,
        flameExposureS,
        flameExposureStep,
      },
      kind: 'bench-adapter',
      experimentId: core.experimentId,
      definitionId: core.id,
      definitionVersion: core.version,
      evidence: [...evidence],
      resumeIssue,
      scene: {
        placedIds: layout.placedIds,
        positions: Object.fromEntries(layout.placedIds.map((id) => [id, layout.positions[id]])),
        rotations: Object.fromEntries(
          layout.placedIds.map((id) => [id, layout.rotations[id] ?? 0]),
        ),
        relationships: layout.relationships,
      },
      bench: { lab: b.lab, lit: b.lit, spilledTotalMl: b.spilledTotalMl },
      safety: { mode: a.mode, mistakes: a.mistakes },
      measurements: {
        startedAtMs: m.startedAtMs,
        rows: m.rows,
        tare: m.tare,
        elapsedS: stopwatchSeconds(m.stopwatch, Date.now()),
      },
    }
  }
  const save = () => {
    if (timer) clearTimeout(timer)
    timer = undefined
    if (!matches()) return
    try {
      getStorage()?.setItem(labSessionKey(core.experimentId), JSON.stringify(capture()))
    } catch {
      /* memory-only */
    }
    lastWrite = Date.now()
  }
  const changed = () => {
    publish()
    if (!timer) timer = setTimeout(save, Math.max(0, 1000 - (Date.now() - lastWrite)))
  }
  const validateAction = (
    action: { kind: 'transfer'; from: string; to: string } | { kind: 'observe' },
    readingId?: string,
    pairedReadingId?: string,
  ) => {
    if (!matches() || resumeIssue || safety.getState().mode !== 'guided') return false
    const step = core.guidedSteps?.[evidence.length]
    if (!step || step.expectedAction.kind !== action.kind) return false
    if (adapter.activities?.[step.id] && !readingId) return false
    if (
      step.expectedAction.kind === 'transfer' &&
      (action.kind !== 'transfer' ||
        step.expectedAction.from !== action.from ||
        step.expectedAction.to !== action.to)
    )
      return false
    if (!evaluateCriteria(core.chemistry, bench.getState().lab, step.completeWhen)) return false
    // An observation is evidence only after an earlier physical action in this session.
    if (action.kind === 'observe' && evidence.length === 0) return false
    const next = [
      ...evidence,
      {
        stepId: step.id,
        kind: action.kind,
        ...(readingId ? { readingId } : {}),
        ...(pairedReadingId ? { pairedReadingId } : {}),
      },
    ]
    if (
      next.length === core.guidedSteps?.length &&
      !evaluateCriteria(core.chemistry, bench.getState().lab, core.successCriteria)
    )
      return false
    evidence = next
    message = ''
    changed()
    return true
  }
  const updateEndpoint = () => {
    if (!adapter.titration) return
    const ok =
      !valveOpen && evaluateCriteria(core.chemistry, bench.getState().lab, core.successCriteria)
    if (ok && endpointSinceS === null) endpointSinceS = bench.getState().lab.timeS
    if (!ok) endpointSinceS = null
  }
  const validateTap = () => {
    const receipt = tapReceipt
    if (
      receipt?.guided &&
      readVolumeMl(core.chemistry, bench.getState().lab, receipt.from) < receipt.beforeMl - 1e-9 &&
      validateAction({ kind: 'transfer', from: receipt.from, to: receipt.to })
    )
      tapReceipt = null
  }
  const suspend = () => {
    assayHeating = false
    bathHeating = false
    rinsing = false
    gasCapture = null
    circuit = { ...circuit, powered: false }
    cellControls = freshCellControls()
    if (adapter.flame) bench.getState().setLit(adapter.flame.burnerId, false)
    if (adapter.ammonia) bench.getState().setLit(adapter.ammonia.burnerId, false)
    valveOpen = false
    bench.setState({ stirring: [] })
    if (tapReceipt?.guided) resumeIssue = true
    tapReceipt = null
    if (pending?.guided) {
      const contents = bench.getState().lab.containers[pending.to]?.contents ?? {}
      if (Object.entries(contents).some(([id, amount]) => amount > (pending?.before[id] ?? 0)))
        resumeIssue = true
    }
    pending = null
    bench.getState().straighten()
    bench.setState({ pour: null, pourHistory: null, readout: null })
    useReactionEffectsStore.getState().clear()
    useParticleViewStore.getState().close()
  }
  const start = (saved: BenchAdapterSnapshot | null) => {
    bench.getState().configure(core.chemistry)
    scene.getState().resetEquipment()
    const layout = saved?.scene ?? adapter.initialLayout
    scene.setState({
      ...layout,
      selectedId: null,
      selectedIds: [],
      placement: null,
      draggingId: null,
      pressedId: null,
      hoveredId: null,
      tiltHandleHoveredId: null,
      dragStart: null,
      past: [],
      future: [],
    })
    bench.getState().sync(layout.placedIds)
    if (saved)
      bench.setState({
        ...saved.bench,
        lab: saved.bench.lab,
        pour: null,
        pourHistory: null,
        clockS: 0,
      })
    safety.setState({
      experimentId: core.experimentId,
      mode: saved?.safety.mode ?? 'guided',
      mistakes: saved?.safety.mistakes ?? [],
      alert: null,
    })
    log.getState().begin(core.experimentId, Date.now())
    log.setState({
      rows: saved?.measurements.rows ?? [],
      tare: saved?.measurements.tare ?? {},
      startedAtMs: saved?.measurements.startedAtMs ?? null,
      stopwatch: { running: false, sinceMs: null, accumulatedS: saved?.measurements.elapsedS ?? 0 },
      open: false,
      autoRecord: null,
    })
    gasConnected = saved?.auxiliary?.gasConnected ?? true
    catalystAddedS = saved?.auxiliary?.catalystAddedS ?? null
    gasCapture = null
    light = saved?.auxiliary?.light ?? freshLight()
    circuit = { ...(saved?.auxiliary?.circuit ?? freshCircuit()), powered: false }
    cellControls = freshCellControls()
    assayConnected = saved?.auxiliary?.assayConnected ?? false
    assayHeating = false
    bathHeating = false
    rinsing = false
    flameExposureS = saved?.auxiliary?.flameExposureS ?? 0
    flameExposureStep = saved?.auxiliary?.flameExposureStep ?? ''
    valveOpen = false
    endpointSinceS = saved?.auxiliary?.valveOpen ? null : (saved?.auxiliary?.endpointSinceS ?? null)
    tapReceipt = null
    bench.setState({ lidOpenIds: saved?.auxiliary?.lidOpenIds ?? [] })
    if (adapter.flame) bench.getState().setLit(adapter.flame.burnerId, false)
    if (adapter.ammonia) bench.getState().setLit(adapter.ammonia.burnerId, false)
    evidence = saved?.evidence ?? []
    resumeIssue = saved?.resumeIssue ?? false
    freeLab = null
    pending = null
    paperTest = null
    message = ''
    if (safety.getState().mode === 'free') freeLab = bench.getState().lab
    active = true
  }
  const session = {
    adapter,
    core,
    substanceAmount: (containerId: string, substanceId: string) =>
      bench.getState().lab.containers[containerId]?.contents[substanceId] ?? 0,
    stepReading: (stepId: string) =>
      log
        .getState()
        .rows.find((row) => row.id === evidence.find((e) => e.stepId === stepId)?.readingId),
    lightState: () => light,
    circuitState: () => circuit,
    cellState() {
      const cell = core.chemistry.electrochemicalCell
      if (!cell || !adapter.electrochemical || !matches()) return null
      const b = bench.getState()
      const s = scene.getState()
      const containers =
        cell.kind === 'daniell' ? [cell.zincId, cell.copperId, cell.bridgeId] : [cell.vesselId]
      const assembled = [...containers, adapter.electrochemical.instrumentId].every(
        (id) => s.placedIds.includes(id) && s.draggingId !== id && s.pressedId !== id,
      )
      const potential =
        cell.kind === 'daniell' ? daniellPotential(core.chemistry, b.lab, cell) : null
      const reagentsReady =
        cell.kind === 'daniell'
          ? potential !== null
          : readVolumeMl(core.chemistry, b.lab, cell.vesselId) > 0 &&
            chlorideReactantMoles(b.lab, cell.vesselId) > 0
      const ready =
        assembled &&
        !b.pour &&
        cellControls.immersed &&
        cellControls.leadsConnected &&
        cellControls.bridgeSeated &&
        reagentsReady
      return {
        ...cellControls,
        kind: cell.kind,
        assembled,
        ready,
        voltage: ready && potential !== null ? potential * (cellControls.swapped ? -1 : 1) : null,
        currentMa:
          ready && cellControls.running && potential !== null
            ? loadedDaniellCurrent(potential) * 1000
            : 0,
        depositMg:
          cell.kind === 'daniell'
            ? session.substanceAmount(cell.copperId, 'copper-deposit') * 1000
            : 0,
        leftMg:
          cell.kind === 'chloride'
            ? session.substanceAmount(cell.vesselId, 'copper-deposit-left') * 1000
            : 0,
        rightMg:
          cell.kind === 'chloride'
            ? session.substanceAmount(cell.vesselId, 'copper-deposit-right') * 1000
            : 0,
        extractedMg: (b.lab.releasedGasG?.[chlorineGasId] ?? 0) * 1000,
      }
    },
    electricalDrive(): ElectricalDrive | undefined {
      const cell = session.cellState()
      if (!cell?.running || !cell.ready || !useLabReadinessStore.getState().goggles)
        return undefined
      if (cell.kind === 'chloride') return cell.swapped ? 'left-cathode' : 'right-cathode'
      return cell.currentMa > 0 ? 'load' : undefined
    },
    operateCell(control: CellControl) {
      const state = session.cellState()
      if (!state || !state.assembled || bench.getState().pour) return false
      if (control === 'power') {
        const requiredStep =
          state.kind === 'daniell' ? 'deposit' : state.swapped ? 'left-deposit' : 'right-deposit'
        const currentStep = core.guidedSteps?.[evidence.length]?.id
        if (!state.running && safety.getState().mode === 'guided' && currentStep !== requiredStep) {
          message =
            state.kind === 'daniell'
              ? 'Finish the meter and bridge observations before switching on the load.'
              : 'Follow the current step and check which electrode is negative.'
          publish()
          return false
        }
        if (
          !state.running &&
          (!state.ready || completed() || !useLabReadinessStore.getState().goggles)
        ) {
          message =
            state.kind === 'chloride'
              ? 'Enable virtual extraction, connect the cell and put on safety goggles.'
              : 'Connect the cell and put on safety goggles before using the load.'
          publish()
          return false
        }
        cellControls = { ...cellControls, running: !state.running }
      } else {
        if (state.running || (control === 'swap' && !state.leadsConnected)) return false
        if (control === 'electrodes') cellControls.immersed = !state.immersed
        if (control === 'bridge') cellControls.bridgeSeated = !state.bridgeSeated
        if (control === 'leads') cellControls.leadsConnected = !state.leadsConnected
        if (control === 'swap') cellControls.swapped = !state.swapped
      }
      message = ''
      publish()
      return true
    },
    instrumentGasOutlets() {
      if (adapter.organicAssay)
        return session.assayState()?.connected
          ? (core.chemistry.gasOutlets ?? []).map((o) => o.id)
          : []
      if (!adapter.kinetics || !gasConnected) return []
      const p = scene.getState(),
        ids = [
          adapter.kinetics.controlId,
          adapter.kinetics.catalysedId,
          adapter.kinetics.controlSyringeId,
          adapter.kinetics.catalysedSyringeId,
          'gas-delivery-tube',
          'gas-delivery-tube~2',
        ]
      if (
        !ids.every(
          (id) =>
            p.placedIds.includes(id) &&
            p.positions[id] &&
            Math.hypot(
              p.positions[id].x - adapter.initialLayout.positions[id].x,
              p.positions[id].z - adapter.initialLayout.positions[id].z,
            ) < 0.05,
        )
      )
        return []
      return (core.chemistry.gasOutlets ?? []).map((o) => o.id)
    },
    gasCapture: () => gasCapture,
    captureGasReadings() {
      const a = session.activity(),
        k = adapter.kinetics
      if (
        !matches() ||
        !k ||
        a?.kind !== 'gas-pair' ||
        bench.getState().pour ||
        resumeIssue ||
        safety.getState().mode !== 'guided'
      )
        return false
      if (session.instrumentGasOutlets().length !== 2) {
        message = 'Restore the connected gas paths. Reset Experiment for a fresh comparison.'
        publish()
        return false
      }
      const timeS = bench.getState().lab.timeS
      if (
        a.phase === 'final' &&
        (catalystAddedS === null || timeS - catalystAddedS < k.minimumSeconds)
      ) {
        message = 'Wait for at least 30 active model seconds after adding the catalyst.'
        publish()
        return false
      }
      gasCapture = {
        first: readGasVolumeMl(core.chemistry, bench.getState().lab, k.controlSyringeId),
        second: readGasVolumeMl(core.chemistry, bench.getState().lab, k.catalysedSyringeId),
        timeS,
        phase: a.phase,
      }
      message = 'Both syringe readings captured at the same model time. Enter the held values.'
      publish()
      return true
    },
    addCatalyst() {
      const k = adapter.kinetics,
        expected = core.guidedSteps?.[evidence.length]?.expectedAction
      if (!matches() || !k || bench.getState().pour) return false
      if (
        safety.getState().mode === 'guided' &&
        (resumeIssue || expected?.kind !== 'transfer' || expected.from !== k.catalystStockId)
      ) {
        message = 'Record the initial syringe readings before adding catalyst.'
        publish()
        return false
      }
      if (
        !bench.getState().transferSolid(k.catalystStockId, k.catalysedId, k.catalystId, k.catalystG)
      ) {
        message = 'The prepared catalyst addition is unavailable.'
        publish()
        return false
      }
      catalystAddedS = bench.getState().lab.timeS
      gasCapture = null
      validateAction({ kind: 'transfer', from: k.catalystStockId, to: k.catalysedId })
      changed()
      return true
    },
    kineticsResult() {
      if (!adapter.kinetics || !completed()) return null
      const first = session.stepReading('initial-readings'),
        last = session.stepReading('final-readings'),
        fPair = log
          .getState()
          .rows.find(
            (r) => r.id === evidence.find((e) => e.stepId === 'initial-readings')?.pairedReadingId,
          ),
        lPair = log
          .getState()
          .rows.find(
            (r) => r.id === evidence.find((e) => e.stepId === 'final-readings')?.pairedReadingId,
          )
      if (
        !first ||
        !last ||
        !fPair ||
        !lPair ||
        first.modelTimeS === undefined ||
        last.modelTimeS === undefined ||
        last.modelTimeS <= first.modelTimeS
      )
        return null
      const seconds = last.modelTimeS - first.modelTimeS
      return {
        seconds,
        controlDelta: last.value - first.value,
        catalysedDelta: lPair.value - fPair.value,
        controlRate: (last.value - first.value) / seconds,
        catalysedRate: (lPair.value - fPair.value) / seconds,
      }
    },
    ammoniaState: () => bench.getState().lab.gasApparatus ?? freshGasApparatus(),
    ammoniaPressure: () =>
      adapter.ammonia
        ? gasPressureKpa(core.chemistry, bench.getState().lab, adapter.ammonia.collectorId)
        : null,
    operateAmmonia(
      action: 'extract' | 'connect' | 'indicator' | 'load' | 'heat' | 'isolate' | 'jet' | 'inject',
    ) {
      const a = adapter.ammonia
      if (!matches() || !a) return false
      const fail = (s: string) => {
          message = s
          publish()
          return false
        },
        b = bench.getState(),
        g = b.lab.gasApparatus!
      const update = (patch: Partial<typeof g>) => {
        bench.setState((s) => ({ lab: { ...s.lab, gasApparatus: { ...g, ...patch } } }))
        changed()
        return true
      }
      if (b.pour) return fail('Wait for the water transfer to finish.')
      if (action === 'extract') {
        if (
          g.extracting &&
          (g.phase !== 'disconnected' ||
            session.substanceAmount(a.generatorId, 'ammonium-chloride') > 0)
        )
          return fail('Keep extraction on while gas or reactive charges remain.')
        return update({ extracting: !g.extracting })
      }
      if (!g.extracting) return fail('Start virtual extraction before using the apparatus.')
      if (action === 'connect') {
        if (!useLabReadinessStore.getState().goggles)
          return fail('Put on virtual goggles before connecting the apparatus.')
        if (readVolumeMl(core.chemistry, b.lab, a.collectorId) > 0)
          return fail('The collection flask must be dry. Reset Experiment for a fresh setup.')
        if (!core.allowedEquipment.every((id) => scene.getState().placedIds.includes(id)))
          return fail('Restore all apparatus before connecting.')
        scene.setState((s) => ({
          positions: {
            ...s.positions,
            ...adapter.initialLayout.positions,
            [a.burnerId]: { ...adapter.initialLayout.positions[a.generatorId] },
          },
        }))
        return update({ phase: 'collecting', triggered: false })
      }
      if (action === 'heat') {
        const on = b.lit.includes(a.burnerId)
        if (!on && g.phase !== 'collecting')
          return fail('Connect the vented collection path before warming the generator.')
        if (!on && session.substanceAmount(a.generatorId, 'ammonium-chloride') <= 0)
          return fail('Load the supplied charge before warming.')
        const ok = b.setLit(a.burnerId, !on)
        changed()
        return ok
      }
      if (action === 'isolate') {
        if (b.lit.includes(a.burnerId))
          return fail('Stop heating before isolating the collection flask.')
        if (g.phase !== 'collecting')
          return fail('Connect and collect gas before isolating the flask.')
        if (safety.getState().mode === 'guided' && evidence.length < 4)
          return fail('Record the gas collection observation first.')
        return update({ phase: 'isolated' })
      }
      if (action === 'jet') {
        if (g.phase !== 'isolated')
          return fail('Isolate the generator to its hood outlet before connecting water.')
        return update({ phase: 'fountain' })
      }
      if (action === 'inject') {
        if (
          g.phase !== 'fountain' ||
          g.triggered ||
          readVolumeMl(core.chemistry, b.lab, a.reservoirId) < 1
        )
          return fail('Connect the jet and use the trigger once, with water in the reservoir.')
        const v = readVolumeMl(core.chemistry, b.lab, a.reservoirId)
        let lab = b.lab
        for (const [id, n] of Object.entries(lab.containers[a.reservoirId].contents)) {
          const moved = n / v
          lab = withContents(lab, a.reservoirId, { [id]: -moved })
          lab = withContents(lab, a.collectorId, { [id]: moved })
        }
        bench.setState({ lab: { ...lab, gasApparatus: { ...g, triggered: true } } })
        changed()
        return true
      }
      const from = action === 'indicator' ? a.indicatorId : a.chargeId,
        to = action === 'indicator' ? a.reservoirId : a.generatorId,
        expected = core.guidedSteps?.[evidence.length]?.expectedAction
      if (
        safety.getState().mode === 'guided' &&
        (resumeIssue ||
          expected?.kind !== 'transfer' ||
          expected.from !== from ||
          expected.to !== to)
      )
        return fail('Finish the current guided action first.')
      if (action === 'indicator' && readVolumeMl(core.chemistry, b.lab, to) < 249.9)
        return fail('Fill the water reservoir before adding indicator.')
      if (
        action === 'load' &&
        (g.phase !== 'collecting' || !useLabReadinessStore.getState().goggles)
      )
        return fail('Connect the vented apparatus with goggles on before loading the charge.')
      const ok =
        action === 'indicator'
          ? b.dispenseLiquid(from, to, 0.04)
          : b.transferSolid(from, to, 'ammonium-chloride', 1)
      if (!ok)
        return fail(
          'The prepared transfer is unavailable. Check the apparatus and remaining charge.',
        )
      validateAction({ kind: 'transfer', from, to })
      changed()
      return true
    },
    sodiumShieldReady() {
      const n = adapter.sodium,
        p = scene.getState().positions
      return !!(
        n &&
        scene.getState().placedIds.includes(n.shieldId) &&
        p[n.shieldId] &&
        p[n.vesselId] &&
        Math.abs(p[n.shieldId].x - p[n.vesselId].x) < 0.1 &&
        Math.abs(p[n.shieldId].z - p[n.vesselId].z - 0.75) < 0.1
      )
    },
    operateSodium(action: 'shield' | 'indicator' | 'take' | 'place') {
      const n = adapter.sodium
      if (!matches() || !n) return false
      const fail = (text: string) => {
        message = text
        publish()
        return false
      }
      if (bench.getState().pour) return fail('Wait for the water transfer to finish.')
      if (action === 'shield') {
        if (session.substanceAmount(n.vesselId, 'sodium-metal') > 0)
          return fail('Keep the shield in place while metal is reacting.')
        const p = scene.getState().positions[n.vesselId]
        if (!p || !scene.getState().placedIds.includes(n.shieldId))
          return fail('Restore the shield and reaction beaker first.')
        scene.setState((s) => ({
          positions: { ...s.positions, [n.shieldId]: { x: p.x, z: p.z + 0.75 } },
        }))
        changed()
        return true
      }
      const from =
          action === 'indicator' ? n.indicatorId : action === 'take' ? n.stockId : n.toolId,
        to = action === 'take' ? n.toolId : n.vesselId,
        expected = core.guidedSteps?.[evidence.length]?.expectedAction
      if (
        safety.getState().mode === 'guided' &&
        (resumeIssue ||
          expected?.kind !== 'transfer' ||
          expected.from !== from ||
          expected.to !== to)
      )
        return fail('Finish the current guided action first.')
      if (readVolumeMl(core.chemistry, bench.getState().lab, n.vesselId) < 499.9)
        return fail('Prepare the full water sample before adding anything.')
      if (
        action !== 'indicator' &&
        (!session.sodiumShieldReady() || !useLabReadinessStore.getState().goggles)
      )
        return fail('Position the shield and put on virtual goggles first.')
      if (bench.getState().lit.length)
        return fail('Keep all ignition sources off during this demonstration.')
      const ok =
        action === 'indicator'
          ? bench.getState().dispenseLiquid(from, to, 0.04)
          : bench.getState().transferSolid(from, to, 'sodium-metal', n.grams)
      if (!ok) return fail('This transfer is unavailable. Check the prepared portion and dry tool.')
      validateAction({ kind: 'transfer', from, to })
      changed()
      return true
    },
    conductivityResult() {
      const c = adapter.conductivity,
        p = scene.getState().positions,
        target = circuit.targetId
      if (!c) return null
      const aligned = !!(
        p[c.apparatusId] &&
        p[target] &&
        scene.getState().placedIds.includes(c.apparatusId) &&
        scene.getState().placedIds.includes(target) &&
        Math.hypot(
          p[c.apparatusId].x + 0.26 - p[target].x,
          p[c.apparatusId].z - 0.1 - p[target].z,
        ) < 0.05
      )
      const volume = readVolumeMl(core.chemistry, bench.getState().lab, target),
        fill = getVesselFill(target.split('~')[0])
      const contact = aligned && circuit.immersed && !!fill && fill.heightForVolume(volume) > 0.17
      const kappa = solutionConductivity(core.chemistry, bench.getState().lab, target)
      const ready =
        matches() &&
        circuit.connected &&
        circuit.powered &&
        circuit.clean &&
        contact &&
        kappa !== null
      return {
        ready,
        kappa: ready ? kappa : null,
        currentMa: ready ? (kappa! * c.voltageRms) / c.cellConstantPerCm : null,
        contact,
      }
    },
    operateCircuit(action: 'connect' | 'power' | 'place' | 'lift' | 'rinse', id?: string) {
      const c = adapter.conductivity
      if (!matches() || !c) return false
      const fail = (s: string) => {
        message = s
        publish()
        return false
      }
      if (bench.getState().pour) return fail('Wait for the liquid transfer to finish.')
      if (action === 'connect') {
        if (circuit.powered) return fail('Switch off before changing the circuit.')
        circuit = { ...circuit, connected: !circuit.connected }
      } else if (action === 'power') {
        if (!circuit.powered && !circuit.connected) return fail('Connect the circuit first.')
        circuit = { ...circuit, powered: !circuit.powered }
      } else {
        if (circuit.powered) return fail('Switch off before moving or rinsing electrodes.')
        if (action === 'place') {
          if (!id || !c.sampleIds.includes(id) || !scene.getState().positions[id])
            return fail('Choose a sample beaker.')
          if (circuit.immersed) return fail('Lift the electrodes before changing samples.')
          if (!circuit.clean) return fail('Rinse the electrodes before testing another sample.')
          const p = scene.getState().positions[id]
          scene.setState((s) => ({
            positions: { ...s.positions, [c.apparatusId]: { x: p.x - 0.26, z: p.z + 0.1 } },
          }))
          circuit = { ...circuit, targetId: id, immersed: true }
        } else if (action === 'lift') {
          circuit = { ...circuit, clean: circuit.immersed ? false : circuit.clean, immersed: false }
          scene.setState((s) => ({
            positions: {
              ...s.positions,
              [c.apparatusId]: adapter.initialLayout.positions[c.apparatusId],
            },
          }))
        } else {
          if (circuit.immersed) return fail('Lift the electrodes before rinsing.')
          rinsing = true
          if (!bench.getState().pourAmount(c.waterId, c.wasteId, 5)) {
            rinsing = false
            return fail('Not enough rinse water or waste space. Reset for a fresh trial.')
          }
        }
      }
      message = ''
      changed()
      return true
    },
    currentDisplacementTrial: () =>
      adapter.displacement?.trials.find((t) =>
        core.guidedSteps?.[evidence.length]?.id.endsWith(t.id),
      ) ?? adapter.displacement?.trials.at(-1),
    phaseResult: (id: string) =>
      phaseObservation(adapter, bench.getState().lab, id, bench.getState().stirring.includes(id)),
    flameInPosition() {
      const f = adapter.flame,
        p = scene.getState().positions
      return !!(
        f &&
        p[f.loopId] &&
        p[f.burnerId] &&
        scene.getState().placedIds.includes(f.loopId) &&
        scene.getState().placedIds.includes(f.burnerId) &&
        Math.hypot(p[f.loopId].x + 0.23 - p[f.burnerId].x, p[f.loopId].z - p[f.burnerId].z) < 0.05
      )
    },
    flameResult() {
      const f = adapter.flame
      if (!f) return null
      const samples = f.samples.filter(
        (s) => (bench.getState().lab.containers[f.loopId]?.contents[s.substanceId] ?? 0) > 1e-9,
      )
      const sample = samples.length === 1 ? samples[0] : null
      const emitting =
        !!sample && session.flameInPosition() && bench.getState().lit.includes(f.burnerId)
      return {
        sample,
        emitting,
        colorCode: emitting ? sample!.colorCode : samples.length > 1 ? 5 : 0,
        color: emitting ? sample!.color : '#318fef',
        colorName: emitting ? sample!.colorName : FLAME_COLORS[samples.length > 1 ? 5 : 0],
        exposureS: flameExposureS,
        temperatureC: bench.getState().lab.containers[f.loopId]?.temperatureC ?? 25,
      }
    },
    instrumentHeating() {
      if (adapter.esterification && bathHeating) {
        const state = session.esterificationState()
        if (state?.aligned && useLabReadinessStore.getState().goggles)
          return {
            [adapter.esterification.vesselId]: Math.max(0.01, (58 - state.temperatureC) * 3),
          }
      }
      if (adapter.organicAssay) {
        const state = session.assayState()
        if (!state?.connected || !state.heating || !useLabReadinessStore.getState().goggles)
          return {}
        const temperature =
          bench.getState().lab.containers[adapter.organicAssay.generatorId].temperatureC
        return { [adapter.organicAssay.generatorId]: Math.max(0.01, (130 - temperature) * 3) }
      }
      if (adapter.ammonia) {
        const a = adapter.ammonia,
          b = bench.getState(),
          t = b.lab.containers[a.generatorId]?.temperatureC ?? 25
        const positions = scene.getState().positions,
          from = positions[a.burnerId],
          to = positions[a.generatorId],
          aligned = !!(from && to && Math.hypot(from.x - to.x, from.z - to.z) < 0.05)
        return {
          [a.generatorId]:
            b.lit.includes(a.burnerId) && b.lab.gasApparatus?.phase === 'collecting' && aligned
              ? Math.max(0, Math.min(3, (60 - t) * 4))
              : 0,
        }
      }
      return adapter.flame &&
        session.flameInPosition() &&
        bench.getState().lit.includes(adapter.flame.burnerId)
        ? { [adapter.flame.loopId]: 700 }
        : {}
    },
    tickInstruments(dtMs: number) {
      const activity = session.activity(),
        f = adapter.flame
      if (
        !matches() ||
        !f ||
        activity?.kind !== 'flame' ||
        !session.flameResult()?.emitting ||
        safety.getState().mode !== 'guided'
      )
        return
      const step = core.guidedSteps![evidence.length].id
      if (flameExposureStep !== step) {
        flameExposureS = 0
        flameExposureStep = step
      }
      const next = Math.min(
        f.exposureSeconds,
        flameExposureS + Math.max(0, Math.min(0.25, dtMs / 1000)),
      )
      if (next !== flameExposureS) {
        flameExposureS = next
        changed()
      }
    },
    holdFlameLoop(on: boolean) {
      const f = adapter.flame,
        p = f && scene.getState().positions[f.burnerId]
      if (!matches() || !f || !p) return false
      // A dedicated insulated-handle action; direct bare-hand hot movement remains blocked.
      scene.setState((s) => ({
        positions: {
          ...s.positions,
          [f.loopId]: on ? { x: p.x - 0.23, z: p.z } : adapter.initialLayout.positions[f.loopId],
        },
      }))
      changed()
      return true
    },
    transferFlameTrace(stockId?: string) {
      const f = adapter.flame
      if (!matches() || !f) return false
      const fail = (text: string) => {
        message = text
        publish()
        return false
      }
      if (
        session.flameInPosition() ||
        bench.getState().lit.includes(f.burnerId) ||
        (bench.getState().lab.containers[f.loopId]?.temperatureC ?? 0) >= 50
      )
        return fail('Put out the burner, move the loop to rest and wait until it is below 50 °C.')
      const sample = stockId
        ? f.samples.find((s) => s.stockId === stockId)
        : f.samples.find(
            (s) => (bench.getState().lab.containers[f.loopId]?.contents[s.substanceId] ?? 0) > 0,
          )
      if (!sample) return fail('Choose an available sample trace.')
      const from = stockId ?? f.loopId,
        to = stockId ? f.loopId : f.wasteId
      const action = core.guidedSteps?.[evidence.length]?.expectedAction
      if (
        safety.getState().mode === 'guided' &&
        (resumeIssue || action?.kind !== 'transfer' || action.from !== from || action.to !== to)
      )
        return fail('Finish the current guided action first.')
      if (stockId && readMassG(core.chemistry, bench.getState().lab, f.loopId) > 1e-9)
        return fail('Clear the used trace before loading another sample.')
      if (!bench.getState().transferSolid(from, to, sample.substanceId, sample.grams))
        return fail('This trace transfer is unavailable.')
      flameExposureS = 0
      flameExposureStep = ''
      validateAction({ kind: 'transfer', from, to })
      changed()
      return true
    },
    addHalogen() {
      const trial = session.currentDisplacementTrial(),
        action = core.guidedSteps?.[evidence.length]?.expectedAction
      if (!matches() || !trial) return false
      if (
        safety.getState().mode === 'guided' &&
        (resumeIssue ||
          action?.kind !== 'transfer' ||
          action.from !== trial.halogenStockId ||
          action.to !== trial.sampleId)
      ) {
        message = 'Prepare the correct sample before adding its halogen.'
        publish()
        return false
      }
      const from = trial.halogenStockId,
        to = trial.sampleId
      tapReceipt = {
        from,
        to,
        beforeMl: readVolumeMl(core.chemistry, bench.getState().lab, from),
        guided: safety.getState().mode === 'guided',
      }
      if (!bench.getState().dispenseLiquid(from, to, trial.reagentMl)) {
        tapReceipt = null
        message = 'The prepared halogen dose is unavailable.'
        publish()
        return false
      }
      validateTap()
      changed()
      return true
    },
    addSolid(from: string, to: string, g: number) {
      const trial = adapter.calorimetry?.trials.find((t) => t.stockId === from && t.cupId === to)
      if (!matches() || !trial) return false
      const fail = (text: string) => {
        message = text
        publish()
        return false
      }
      const action = core.guidedSteps?.[evidence.length]?.expectedAction
      if (
        safety.getState().mode === 'guided' &&
        (resumeIssue || action?.kind !== 'transfer' || action.from !== from || action.to !== to)
      )
        return fail('Record the baseline temperature before adding this solute.')
      if (readVolumeMl(core.chemistry, bench.getState().lab, to) < 99.9)
        return fail('Add 100 mL of water before adding solid. Never pour water onto this solute.')
      if (!bench.getState().lidOpenIds.includes(to))
        return fail('Open the cup lid before adding the solid portion.')
      const before = bench.getState().lab.containers[from]?.contents[trial.soluteId] ?? 0
      const ok = bench.getState().transferSolid(from, to, trial.soluteId, g)
      if (!ok) return fail('This solid addition is unavailable. Check the remaining portion.')
      if ((bench.getState().lab.containers[from]?.contents[trial.soluteId] ?? 0) < before)
        validateAction({ kind: 'transfer', from, to })
      changed()
      return true
    },
    titrationState: () => ({
      valveOpen,
      endpointSeconds:
        endpointSinceS === null ? 0 : Math.max(0, bench.getState().lab.timeS - endpointSinceS),
    }),
    setValve(on: boolean) {
      const config = adapter.titration
      if (!matches() || !config) return false
      const action = core.guidedSteps?.[evidence.length]?.expectedAction
      if (
        on &&
        safety.getState().mode === 'guided' &&
        (action?.kind !== 'transfer' || action.from !== config.buretteId)
      ) {
        message = 'Finish the current guided action before opening the stopcock.'
        publish()
        return false
      }
      valveOpen = on
      updateEndpoint()
      changed()
      return true
    },
    precipitateResult(id: string) {
      const p = adapter.precipitation
      if (!p || !matches() || !scene.getState().placedIds.includes(id)) return null
      const solids = p.solids
        .map((s) => ({
          ...s,
          grams: bench.getState().lab.containers[id]?.contents[s.substanceId] ?? 0,
        }))
        .filter((s) => s.grams > 1e-7)
      return {
        ready:
          session.activity()?.kind === 'precipitate' &&
          session.activity()?.containerId === id &&
          evaluateCriteria(
            core.chemistry,
            bench.getState().lab,
            core.guidedSteps![evidence.length].completeWhen,
          ),
        colorCode: solids[0]?.colorCode ?? 0,
        grams: solids.reduce((n, s) => n + s.grams, 0),
        mixed: new Set(solids.map((s) => s.colorCode)).size > 1,
      }
    },
    addTestReagent() {
      const p = adapter.precipitation,
        step = core.guidedSteps?.[evidence.length],
        action = step?.expectedAction
      if (
        !matches() ||
        !p ||
        !step ||
        action?.kind !== 'transfer' ||
        action.from !== p.reagentId ||
        !p.doses[step.id] ||
        resumeIssue ||
        safety.getState().mode !== 'guided' ||
        bench.getState().pour
      )
        return false
      tapReceipt = {
        from: action.from,
        to: action.to,
        beforeMl: readVolumeMl(core.chemistry, bench.getState().lab, action.from),
        guided: true,
      }
      const ok = bench.getState().dispenseLiquid(action.from, action.to, p.doses[step.id])
      if (!ok) {
        tapReceipt = null
        message = 'Check the sample, remaining reagent and equipment.'
        publish()
        return false
      }
      validateTap()
      changed()
      return true
    },
    dispense(from: string, to: string, ml: number) {
      const config = adapter.titration
      if (
        !matches() ||
        !config ||
        !Number.isFinite(ml) ||
        to !== config.flaskId ||
        ![config.buretteId, config.indicatorId].includes(from) ||
        bench.getState().pour
      )
        return false
      const fail = (text: string) => {
        message = text
        publish()
        return false
      }
      const guided = safety.getState().mode === 'guided'
      const action = core.guidedSteps?.[evidence.length]?.expectedAction
      if (
        guided &&
        (resumeIssue || action?.kind !== 'transfer' || action.from !== from || action.to !== to)
      )
        return fail('Finish the current guided action first.')
      if (from === config.buretteId) {
        if (!valveOpen) return fail('Open the stopcock before adding titrant.')
        if (!bench.getState().stirring.includes(to))
          return fail('Start Swirling before adding titrant.')
        const positions = scene.getState().positions,
          a = positions[from],
          b = positions[to]
        if (!a || !b || Math.hypot(a.x - b.x, a.z - b.z) > 0.04)
          return fail('Place the flask under the burette tip. Reset Experiment restores the setup.')
        if (![1, 0.1, 0.02].includes(ml)) return false
        endpointSinceS = null
      } else if (Math.abs(ml - config.indicatorMl) > 1e-9) return false
      tapReceipt = {
        from,
        to,
        beforeMl: readVolumeMl(core.chemistry, bench.getState().lab, from),
        guided,
      }
      const ok = bench.getState().dispenseLiquid(from, to, ml)
      if (!ok) {
        tapReceipt = null
        return fail('This addition is unavailable. Check the remaining liquid and equipment.')
      }
      validateTap()
      changed()
      return true
    },
    setLight(patch: Partial<LightState>) {
      if (!matches() || !adapter.optics) return false
      const next = { ...light, ...patch }
      if (
        typeof next.on !== 'boolean' ||
        !['through', 'above'].includes(next.alignment) ||
        (next.targetId !== '' && !core.chemistry.containers.some((c) => c.id === next.targetId))
      )
        return false
      light = next
      changed()
      return true
    },
    opticalResult(id: string) {
      return adapter.optics
        ? opticalObservation(
            core.chemistry,
            bench.getState().lab,
            id,
            scene.getState().placedIds.includes(adapter.optics.sourceId) &&
              scene.getState().placedIds.includes(id)
              ? light
              : { ...light, on: false },
            adapter.optics.scatteringPerGPerMl,
          )
        : null
    },
    testIndicator(id: string, indicator: IndicatorId) {
      if (
        !matches() ||
        bench.getState().pour ||
        !core.chemistry.containers.some((c) => c.id === id)
      )
        return null
      const ph = readPh(core.chemistry, bench.getState().lab, id)
      if (ph === null) return null
      const result = indicatorResult(indicator, ph)
      paperTest =
        indicator === 'universal-paper'
          ? { id, contents: JSON.stringify(bench.getState().lab.containers[id]?.contents) }
          : null
      return result
    },
    activity: () => adapter.activities?.[core.guidedSteps?.[evidence.length]?.id ?? ''],
    assayState() {
      const a = adapter.organicAssay
      if (!a || !matches()) return null
      const b = bench.getState()
      const s = scene.getState()
      const aligned = [a.generatorId, a.dryerId, a.receiverId, a.supportId].every((id) => {
        const p = s.positions[id],
          initial = adapter.initialLayout.positions[id]
        return (
          s.placedIds.includes(id) &&
          p &&
          initial &&
          s.draggingId !== id &&
          s.pressedId !== id &&
          Math.hypot(p.x - initial.x, p.z - initial.z) < 0.06
        )
      })
      const wet = readVolumeMl(core.chemistry, b.lab, a.receiverId) >= 10 - 1e-6
      const hot = (readTemperatureC(b.lab, a.generatorId) ?? Infinity) >= 50
      const gasWaiting = [a.generatorId, a.dryerId].some((id) =>
        Object.entries(b.lab.containers[id]?.contents ?? {}).some(
          ([sub, grams]) =>
            grams > 1e-8 &&
            core.chemistry.substances.some((item) => item.id === sub && item.state === 'gas'),
        ),
      )
      return {
        aligned,
        wet,
        hot,
        gasWaiting,
        connected: aligned && assayConnected,
        heating: assayHeating,
        moistureG: session.substanceAmount(a.dryerId, a.moistureId),
        carbonateG: session.substanceAmount(a.receiverId, a.carbonateId),
        ready:
          aligned &&
          !assayConnected &&
          !assayHeating &&
          !hot &&
          !gasWaiting &&
          evaluateCriteria(core.chemistry, b.lab, core.successCriteria),
      }
    },
    operateAssay(control: 'path' | 'heater') {
      const state = session.assayState()
      if (!state) return false
      if (control === 'heater' && assayHeating) assayHeating = false
      else if (!state.aligned || !state.wet || bench.getState().pour) {
        message = 'Restore the prepared setup and add the limewater before running the test.'
        publish()
        return false
      } else if (control === 'path') {
        if (state.connected && (state.heating || state.hot || state.gasWaiting)) {
          message =
            'Switch off the heater and wait for cooling and gas transfer before isolating the path.'
          publish()
          return false
        }
        assayConnected = !assayConnected
      } else {
        if (!state.connected || completed() || !useLabReadinessStore.getState().goggles) {
          message = 'Connect the test path and put on safety goggles before heating.'
          publish()
          return false
        }
        assayHeating = true
      }
      message = ''
      changed()
      return true
    },
    esterificationState() {
      const config = adapter.esterification
      if (!config || !matches()) return null
      const s = scene.getState()
      const b = bench.getState()
      const tube = s.positions[config.vesselId]
      const bath = s.positions[config.bathId]
      const aligned = Boolean(
        tube &&
        bath &&
        s.placedIds.includes(config.vesselId) &&
        s.placedIds.includes(config.bathId) &&
        Math.hypot(tube.x - bath.x + 0.18, tube.z - bath.z + 0.04) < 0.07,
      )
      const rule = core.chemistry.reactions.find((r) => r.id === config.ruleId)!
      const result = liquidEquilibrium(b.lab, config.vesselId, rule)!
      const temperatureC = b.lab.containers[config.vesselId].temperatureC
      const settled = Math.abs(result.extent) <= 0.015 && result.productMmol > 1
      return {
        ...result,
        aligned,
        heating: bathHeating,
        temperatureC,
        settled,
        ready: settled && !bathHeating && temperatureC <= 35,
      }
    },
    toggleWaterBath() {
      const state = session.esterificationState()
      if (!state) return false
      if (bathHeating) bathHeating = false
      else {
        if (
          !state.aligned ||
          !useLabReadinessStore.getState().goggles ||
          bench.getState().pour ||
          safety.getState().mode !== 'guided' ||
          resumeIssue ||
          completed() ||
          session.activity()?.kind !== 'ester-reading'
        ) {
          message =
            'Place the tube in the bath, put on goggles, and finish the current transfer first.'
          publish()
          return false
        }
        bathHeating = true
      }
      message = ''
      changed()
      return true
    },
    equilibriumResult() {
      const config = adapter.equilibrium
      const rule = core.chemistry.reactions.find((r) => r.id === config?.ruleId)
      return config && rule && matches()
        ? binaryEquilibrium(core.chemistry, bench.getState().lab, config.vesselId, rule)
        : null
    },
    recordReading(command: ReadingCommand) {
      const activity = session.activity()
      if (
        !matches() ||
        !activity ||
        bench.getState().pour ||
        resumeIssue ||
        safety.getState().mode !== 'guided' ||
        completed()
      )
        return false
      if (
        activity.kind === 'indicator' &&
        (paperTest?.id !== activity.containerId ||
          paperTest.contents !==
            JSON.stringify(bench.getState().lab.containers[activity.containerId]?.contents))
      ) {
        message = 'Test this sample with Universal pH Paper before recording.'
        publish()
        return false
      }
      if (activity.kind === 'complex-reading') {
        const result = session.equilibriumResult()
        if (
          !result ||
          Math.abs(result.extent) > 0.000001 ||
          command.kind !== 'complex-reading' ||
          Math.abs(result.concentrationMm - command.value) > 0.00051
        ) {
          message = 'Wait for equilibrium, then copy the calculated concentration you see.'
          publish()
          return false
        }
      }
      if (activity.kind === 'ester-reading') {
        const result = session.esterificationState()
        const baseline = session.stepReading('read-mix')
        if (
          !result?.ready ||
          command.kind !== 'ester-reading' ||
          Math.abs(result.productMmol - command.value) > 0.050001 ||
          (baseline && command.value >= baseline.value)
        ) {
          message =
            'Wait for the amount to settle. Switch off the bath, let the tube cool, and copy the reading.'
          publish()
          return false
        }
      }
      if (activity.kind === 'cell-reading') {
        const state = session.cellState()
        const phase = activity.phase
        const readings = {
          isolated: 0,
          deposit: state?.depositMg,
          'left-deposit': state?.leftMg,
          'right-deposit': state?.rightMg,
          positive: state?.voltage,
          negative: state?.voltage,
        }
        const expected = readings[phase]
        if (
          !state?.assembled ||
          state.running ||
          command.kind !== 'cell-reading' ||
          expected === null ||
          expected === undefined ||
          Math.abs(expected - command.value) > (phase.endsWith('deposit') ? 0.0051 : 0.00051) ||
          (phase === 'positive' && expected <= 0) ||
          (phase === 'negative' && expected >= 0) ||
          (phase === 'isolated' && (!state.immersed || !state.leadsConnected || state.bridgeSeated))
        ) {
          message = 'Check the circuit setup and copy the reading for this step.'
          publish()
          return false
        }
      }
      if (
        activity.kind === 'assay-reading' &&
        (!session.assayState()?.ready ||
          command.kind !== 'assay-reading' ||
          command.value !== (activity.test === 'water' ? 1 : 2))
      ) {
        message = 'Switch off, cool and isolate the path. Then choose what changed in this test.'
        publish()
        return false
      }
      if (activity.kind === 'gas-pair') {
        const error = checkBenchReading(activity, command, core.chemistry, bench.getState().lab)
        if (
          error ||
          command.kind !== 'gas-pair-reading' ||
          !gasCapture ||
          gasCapture.phase !== activity.phase ||
          Math.abs(command.value - gasCapture.first) > 0.051 ||
          Math.abs(command.secondValue - gasCapture.second) > 0.051
        ) {
          message = error ?? 'Capture both readings, then copy the held syringe values.'
          publish()
          return false
        }
        if (activity.phase === 'final') {
          const initial = session.stepReading('initial-readings'),
            paired = log
              .getState()
              .rows.find(
                (r) =>
                  r.id === evidence.find((e) => e.stepId === 'initial-readings')?.pairedReadingId,
              )
          if (
            !initial ||
            !paired ||
            initial.modelTimeS === undefined ||
            gasCapture.timeS <= initial.modelTimeS ||
            command.value < initial.value - 0.051 ||
            command.secondValue - paired.value <= command.value - initial.value + 0.5
          ) {
            message =
              'The comparison needs a clear gas-rate difference. Check the setup or reset for a fresh trial.'
            publish()
            return false
          }
        }
        const record = (id: string, value: number) =>
          log.getState().record(
            {
              instrument: 'gas-syringe',
              quantity: 'gas-volume',
              targetId: id,
              targetLabel: core.chemistry.containers.find((c) => c.id === id)!.label,
              value,
              modelTimeS: gasCapture!.timeS,
            },
            Date.now(),
          )
        const first = record(activity.containerId, command.value),
          second = record(activity.secondContainerId, command.secondValue),
          ok = validateAction({ kind: 'observe' }, first.id, second.id)
        if (!ok) {
          log.getState().removeRow(first.id)
          log.getState().removeRow(second.id)
          message = 'Complete the current physical action first.'
          publish()
        }
        gasCapture = null
        return ok
      }
      if (
        activity.kind === 'temperature' &&
        bench.getState().lidOpenIds.includes(activity.containerId)
      ) {
        message = 'Close the cup lid before recording temperature.'
        publish()
        return false
      }
      if (activity.kind === 'burette' && activity.phase === 'final') {
        updateEndpoint()
        if (
          valveOpen ||
          endpointSinceS === null ||
          bench.getState().lab.timeS - endpointSinceS < (adapter.titration?.holdSeconds ?? 30)
        ) {
          message = 'Close the stopcock and wait for a stable endpoint for 30 model seconds.'
          publish()
          return false
        }
      }
      if (activity.kind === 'precipitate') {
        const actual = session.precipitateResult(activity.containerId)
        if (
          !actual ||
          actual.mixed ||
          command.kind !== 'precipitate-reading' ||
          command.value !== actual.colorCode ||
          !evaluateCriteria(
            core.chemistry,
            bench.getState().lab,
            core.guidedSteps![evidence.length].completeWhen,
          )
        ) {
          message =
            'Wait for the reaction to finish, then match the solid you can see. Choose No Precipitate when no solid remains.'
          publish()
          return false
        }
      }
      if (activity.kind === 'flame') {
        const f = session.flameResult(),
          sample = adapter.flame!.samples.find((s) => s.id === activity.sampleId)
        if (
          !f?.emitting ||
          f.sample?.id !== sample?.id ||
          f.exposureS < adapter.flame!.exposureSeconds ||
          command.kind !== 'flame-reading' ||
          command.value !== f.colorCode
        ) {
          message =
            'Use the correct sample in the lit flame for 3 model seconds, then match the observed color.'
          publish()
          return false
        }
      }
      if (activity.kind === 'conductivity') {
        const actual = session.conductivityResult()
        if (
          command.kind !== 'conductivity-reading' ||
          circuit.targetId !== activity.containerId ||
          !actual?.ready ||
          Math.abs(command.value - actual.kappa!) > 0.00051
        ) {
          message =
            'Use a connected circuit and clean, immersed electrodes. Switch on and copy the current meter reading.'
          publish()
          return false
        }
      }
      if (activity.kind === 'phase') {
        const actual = session.phaseResult(activity.containerId)
        if (
          !actual?.ready ||
          command.kind !== 'phase-reading' ||
          command.value !== actual.colorCode ||
          command.reactionOccurred !== actual.reactionOccurred
        ) {
          message =
            'Mix until transfer is complete, stop mixing, and compare the upper layer with the original halogen color.'
          publish()
          return false
        }
      }
      if (
        adapter.neutralization &&
        core.guidedSteps?.[evidence.length]?.id === adapter.neutralization.baseBaselineStepId
      ) {
        const first = session.stepReading(adapter.neutralization.baselineStepId)
        if (!first || Math.abs(first.value - command.value) > 0.2) {
          message =
            'The two stocks need starting temperatures within 0.2 °C. Reset for a fresh trial.'
          publish()
          return false
        }
      }
      if (activity.kind === 'optical') {
        const observation = session.opticalResult(activity.containerId)
        if (!observation?.illuminated) {
          message = 'Turn on the light and aim it through this sample.'
          publish()
          return false
        }
        if (
          command.kind !== 'optical-reading' ||
          command.value !== Number(observation.readilyVisible)
        ) {
          message = 'Look at the beam from the side and try again.'
          publish()
          return false
        }
      }
      const error = checkBenchReading(activity, command, core.chemistry, bench.getState().lab)
      if (error) {
        message = error
        publish()
        return false
      }
      const row = log.getState().record(
        {
          instrument: readingInstrument(activity),
          quantity: readingQuantity(activity),
          targetId: activity.containerId,
          targetLabel:
            activity.kind === 'cell-reading'
              ? core.guidedSteps![evidence.length].title
              : activity.kind === 'flame'
                ? (adapter.flame!.samples.find((s) => s.id === activity.sampleId)?.label ??
                  'Flame sample')
                : core.chemistry.containers.find((c) => c.id === activity.containerId)!.label,
          value:
            command.value + (command.kind === 'phase-reading' && command.reactionOccurred ? 10 : 0),
        },
        Date.now(),
      )
      const ok = validateAction({ kind: 'observe' }, row.id)
      if (!ok) {
        log.getState().removeRow(row.id)
        message = 'Complete the current experiment action first.'
        publish()
      }
      return ok
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    getRevision: () => revision,
    isActive: matches,
    hasCheckpoint: () => Boolean(checkpoint?.evidence.length && !checkpoint.resumeIssue),
    status: () => ({
      experimentId: core.experimentId,
      definitionId: core.id,
      version: core.version,
      stepIndex: evidence.length,
      totalSteps: core.guidedSteps?.length ?? 0,
      completed: completed(),
      resumeIssue,
      restored,
      message,
    }),
    readings: () =>
      core.chemistry.containers
        .filter((c) => bench.getState().lab.containers[c.id])
        .map((c) => ({
          id: c.id,
          label: c.label,
          volumeMl: c.gasMeter
            ? readGasVolumeMl(core.chemistry, bench.getState().lab, c.id)
            : readVolumeMl(core.chemistry, bench.getState().lab, c.id),
          massG: readMassG(core.chemistry, bench.getState().lab, c.id),
          unit: c.capacity.unit,
          temperatureC: readTemperatureC(bench.getState().lab, c.id),
        })),
    activate() {
      if (matches()) return
      let saved: BenchAdapterSnapshot | null = null
      try {
        saved = decodeBenchAdapterSession(
          checkpoint
            ? JSON.stringify(checkpoint)
            : (getStorage()?.getItem(labSessionKey(core.experimentId)) ?? null),
          adapter,
        )
        if (!saved) getStorage()?.removeItem(labSessionKey(core.experimentId))
      } catch {
        /* memory-only */
      }
      start(saved)
      restored = Boolean(saved)
      reportedSteps = evidence.length
      reportedCompletion = completed()
      const onHidden = () => {
        if (document.hidden) {
          suspend()
          save()
        }
      }
      const onPageHide = () => {
        suspend()
        save()
      }
      if (typeof window !== 'undefined') {
        window.addEventListener('pagehide', onPageHide)
        document.addEventListener('visibilitychange', onHidden)
      }
      disposers = [
        () => {
          if (typeof window !== 'undefined') {
            window.removeEventListener('pagehide', onPageHide)
            document.removeEventListener('visibilitychange', onHidden)
          }
        },
        bench.subscribe((b, p) => {
          if (!matches()) return
          if (b.pour && !p.pour)
            pending = {
              from: b.pour.sourceId,
              to: b.pour.targetId,
              before: { ...b.lab.containers[b.pour.targetId].contents },
              sourceBefore: { ...b.lab.containers[b.pour.sourceId].contents },
              guided: safety.getState().mode === 'guided',
            }
          if (!b.pour && p.pour && pending) {
            const operation = pending
            pending = null
            if (
              rinsing &&
              adapter.conductivity &&
              operation.from === adapter.conductivity.waterId &&
              operation.to === adapter.conductivity.wasteId
            ) {
              const delivered =
                (b.lab.containers[operation.to]?.contents.water ?? 0) -
                (operation.before.water ?? 0)
              circuit = { ...circuit, clean: delivered >= 5 - 1e-6 }
              rinsing = false
            }
            const action = core.guidedSteps?.[evidence.length]?.expectedAction
            if (
              operation.guided &&
              action?.kind === 'transfer' &&
              ((b.lab.containers[operation.to]?.contents[action.substanceId] ?? 0) >
                (operation.before[action.substanceId] ?? 0) ||
                (adapter.neutralization &&
                  (b.lab.containers[operation.from]?.contents[action.substanceId] ?? 0) <
                    (operation.sourceBefore[action.substanceId] ?? 0)))
            )
              validateAction({ kind: 'transfer', from: operation.from, to: operation.to })
          }
          if (
            b.lab !== p.lab &&
            safety.getState().mode === 'free' &&
            !sameBenchContents(b.lab, p.lab)
          )
            resumeIssue = true
          if (b.lab !== p.lab) {
            validateTap()
            updateEndpoint()
          }
          if (
            (b.lab !== p.lab &&
              (!sameBenchContents(b.lab, p.lab) ||
                Math.floor(b.lab.timeS) !== Math.floor(p.lab.timeS))) ||
            b.lit !== p.lit ||
            b.lidOpenIds !== p.lidOpenIds ||
            b.spilledTotalMl !== p.spilledTotalMl
          )
            changed()
        }),
        scene.subscribe((s, p) => {
          if (bathHeating && !session.esterificationState()?.aligned) {
            bathHeating = false
            message = 'The tube moved. The water bath switched off.'
          }
          if (
            adapter.organicAssay &&
            (s.positions !== p.positions || s.placedIds !== p.placedIds) &&
            !session.assayState()?.aligned
          ) {
            assayHeating = false
            assayConnected = false
            message =
              'The test path moved. Heating stopped. Restore the apparatus before continuing.'
          }
          if (
            adapter.electrochemical &&
            (s.positions !== p.positions || s.placedIds !== p.placedIds)
          ) {
            cellControls = freshCellControls()
          }
          if (
            adapter.kinetics &&
            (s.positions !== p.positions || s.placedIds !== p.placedIds) &&
            session.instrumentGasOutlets().length !== 2
          ) {
            gasConnected = false
            gasCapture = null
            if (evidence.length >= 2) resumeIssue = true
            message =
              'A gas path moved or disconnected. Reset Experiment to restore the prepared setup.'
          }
          if (
            adapter.ammonia &&
            s.positions !== p.positions &&
            bench.getState().lab.gasApparatus?.phase === 'collecting'
          ) {
            const a = adapter.ammonia,
              ids = [
                a.generatorId,
                a.dryerId,
                a.collectorId,
                a.burnerId,
                'gas-delivery-tube',
                'gas-delivery-tube~2',
                'clamp-stand',
              ]
            if (
              ids.some((id) => !s.placedIds.includes(id) || s.positions[id] !== p.positions[id])
            ) {
              bench.getState().setLit(a.burnerId, false)
              bench.setState((b) => ({
                lab: { ...b.lab, gasApparatus: { ...b.lab.gasApparatus!, phase: 'isolated' } },
              }))
              resumeIssue = true
              message =
                'The connected apparatus moved. Heating stopped and the collector was isolated. Reset Experiment to restore the reviewed setup.'
            }
          }
          if (
            s.positions !== p.positions ||
            s.rotations !== p.rotations ||
            s.placedIds !== p.placedIds ||
            s.relationships !== p.relationships
          )
            changed()
        }),
        safety.subscribe((s, p) => {
          if (s.mode !== p.mode) {
            bathHeating = false
            if (s.mode === 'free') freeLab = bench.getState().lab
            else if (freeLab && !sameBenchContents(freeLab, bench.getState().lab)) {
              resumeIssue = true
              pending = null
            }
          }
          if (s.mode !== p.mode || s.mistakes !== p.mistakes) changed()
        }),
        log.subscribe((s, p) => {
          if (s.rows !== p.rows || s.tare !== p.tare || s.stopwatch !== p.stopwatch) changed()
        }),
        useLabReadinessStore.subscribe((s, p) => {
          if (!s.goggles && p.goggles && bathHeating) {
            bathHeating = false
            message = 'The water bath switched off when the goggles were removed.'
            changed()
          }
          if (adapter.organicAssay && !s.goggles && p.goggles && assayHeating) {
            assayHeating = false
            message = 'Heating stopped when the safety goggles were removed.'
            changed()
          }
          if (adapter.electrochemical && !s.goggles && p.goggles && cellControls.running) {
            cellControls.running = false
            message = 'Power stopped when the safety goggles were removed.'
            publish()
          }
        }),
      ]
      publish()
    },
    dispatch(
      command:
        { kind: 'transfer'; from: string; to: string; volumeMl: number } | { kind: 'observe' },
    ) {
      if (!matches()) return false
      if (
        adapter.ammonia &&
        command.kind === 'transfer' &&
        (command.from !== 'beaker-1000~2' ||
          command.to !== adapter.ammonia.reservoirId ||
          session.ammoniaState().triggered)
      ) {
        message =
          'Use the connected apparatus controls. Never pour into the gas generator or gas flask.'
        publish()
        return false
      }
      if (command.kind === 'observe') {
        const ok = validateAction(command)
        if (!ok) {
          message = 'Complete the current action and check the experiment conditions first.'
          publish()
        }
        return ok
      }
      if (
        adapter.sodium &&
        (command.from !== 'beaker-1000~2' ||
          command.to !== adapter.sodium.vesselId ||
          session.substanceAmount(adapter.sodium.vesselId, 'sodium-metal') > 0)
      ) {
        message =
          'Use dry tongs and the prepared indicator controls. Never pour onto reacting sodium.'
        publish()
        return false
      }
      if (adapter.conductivity && (circuit.powered || circuit.immersed)) {
        message = 'Switch off and lift the electrodes before pouring.'
        publish()
        return false
      }
      if (adapter.esterification && command.kind === 'transfer') {
        const state = session.esterificationState()
        if (
          command.from === adapter.esterification.vesselId ||
          command.to !== adapter.esterification.vesselId ||
          !state ||
          state.heating ||
          state.temperatureC > 35
        ) {
          message = 'Switch off the bath and let the tube cool before adding a prepared portion.'
          publish()
          return false
        }
        const expected = core.guidedSteps?.[evidence.length]?.expectedAction
        if (
          safety.getState().mode === 'guided' &&
          (expected?.kind !== 'transfer' || expected.from !== command.from)
        ) {
          message = 'Use the prepared portion shown in the current step.'
          publish()
          return false
        }
      }
      if (
        adapter.organicAssay &&
        (assayConnected ||
          command.from !== adapter.organicAssay.stockId ||
          command.to !== adapter.organicAssay.receiverId)
      ) {
        message =
          'Only the prepared limewater can be transferred into its receiver while the path is isolated.'
        publish()
        return false
      }
      if (adapter.electrochemical && cellControls.immersed) {
        message = 'Switch off the load and lift the electrodes before pouring.'
        publish()
        return false
      }
      if (
        !core.allowedEquipment.includes(command.from) ||
        !core.allowedEquipment.includes(command.to) ||
        !core.chemistry.containers.some((c) => c.id === command.from) ||
        !core.chemistry.containers.some((c) => c.id === command.to)
      )
        return false
      if (adapter.calorimetry?.trials.some((t) => t.cupId === command.to)) {
        if (!bench.getState().lidOpenIds.includes(command.to)) {
          message = 'Open the cup lid before adding water.'
          publish()
          return false
        }
        const trial = adapter.calorimetry.trials.find((t) => t.cupId === command.to)!
        const contents = bench.getState().lab.containers[command.to]?.contents ?? {}
        if ((contents[trial.soluteId] ?? 0) + (contents[trial.dissolvedId] ?? 0) > 0) {
          message = 'Do not pour water onto the solute. Reset Experiment for a fresh trial.'
          publish()
          return false
        }
      }
      if (
        adapter.neutralization &&
        command.to === adapter.neutralization.cupId &&
        !bench.getState().lidOpenIds.includes(command.to)
      ) {
        message = 'Open the cup lid before pouring.'
        publish()
        return false
      }
      if (
        adapter.neutralization &&
        safety.getState().mode === 'guided' &&
        command.from === adapter.neutralization.baseId &&
        core.guidedSteps?.[evidence.length]?.id !== 'mix-base'
      ) {
        message = 'Record both starting temperatures before mixing.'
        publish()
        return false
      }
      if (adapter.displacement) {
        if (adapter.displacement.trials.some((t) => t.halogenStockId === command.from)) {
          message = 'Use Add Halogen for the controlled reagent dose.'
          publish()
          return false
        }
        if (
          (bench.getState().lab.containers[command.from]?.contents.cyclohexane ?? 0) > 0 &&
          adapter.displacement.trials.some((t) => t.sampleId === command.from)
        ) {
          message = 'Keep the layered sample in its tube. Reset Experiment for fresh trials.'
          publish()
          return false
        }
      }
      return bench.getState().pourAmount(command.from, command.to, command.volumeMl)
    },
    suspend,
    save,
    reset() {
      if (!matches()) return
      for (const dispose of disposers) dispose()
      disposers = []
      suspend()
      if (timer) clearTimeout(timer)
      timer = undefined
      try {
        getStorage()?.removeItem(labSessionKey(core.experimentId))
      } catch {
        /* memory-only */
      }
      active = false
      restored = false
      checkpoint = null
      // Reattach subscriptions through the same lifecycle; no restored slot remains.
      session.activate()
      publishBenchMilestone({ core, steps: 0, completed: false, kind: 'reset' })
    },
    dismissRestore() {
      restored = false
      publish()
    },
    deactivate() {
      if (!active) return
      suspend()
      checkpoint = capture()
      save()
      for (const dispose of disposers) dispose()
      disposers = []
      active = false
      publish()
    },
  }
  return session
}

export type BenchAdapterSession = ReturnType<typeof createBenchAdapterSession>
let current: BenchAdapterSession | null = null
let saltCheckpoint: LabSessionSnapshot | null = null
const sessions = new Map<string, BenchAdapterSession>()
const activeListeners = new Set<() => void>()
let activeRevision = 0
const announceActive = () => {
  activeRevision++
  for (const listener of activeListeners) listener()
}
export const subscribeActiveBenchAdapter = (listener: () => void) => {
  activeListeners.add(listener)
  return () => {
    activeListeners.delete(listener)
  }
}
export const getActiveBenchRevision = () => activeRevision
export const hasActiveBenchAdapter = () => current !== null

function benchAdapterKey(adapter: BenchAdapterDefinition) {
  return `${adapter.core.experimentId}:${adapter.core.id}:${adapter.core.version}`
}

export function hasResumableBenchSession(adapter: BenchAdapterDefinition): boolean {
  const session = sessions.get(benchAdapterKey(adapter))
  if (session?.isActive()) {
    const status = session.status()
    return status.stepIndex > 0 && !status.resumeIssue
  }
  if (session?.hasCheckpoint()) return true
  try {
    const saved = decodeBenchAdapterSession(
      storage()?.getItem(labSessionKey(adapter.core.experimentId)) ?? null,
      adapter,
    )
    return Boolean(saved?.evidence.length && !saved.resumeIssue)
  } catch {
    return false
  }
}

export function resetBenchAdapterSession(adapter: BenchAdapterDefinition) {
  const key = benchAdapterKey(adapter)
  const session = sessions.get(key)
  if (session?.isActive()) {
    session.reset()
    return
  }
  sessions.delete(key)
  try {
    storage()?.removeItem(labSessionKey(adapter.core.experimentId))
  } catch {
    /* memory-only */
  }
  publishBenchMilestone({ core: adapter.core, steps: 0, completed: false, kind: 'reset' })
}

export function activateBenchAdapter(adapter: BenchAdapterDefinition) {
  const issues = validateBenchAdapter(adapter)
  if (issues.length) throw new Error(`Unsupported laboratory adapter: ${issues.join(' ')}`)
  const key = benchAdapterKey(adapter)
  let session = sessions.get(key)
  if (current === session && session?.isActive()) return session
  current?.deactivate()
  if (!current) {
    saltCheckpoint = captureLabSession()
    labSessionPersistence.detach()
  }
  if (!session) {
    session = createBenchAdapterSession(adapter)
    sessions.set(key, session)
  }
  current = session
  session.activate()
  announceActive()
  return session
}

export function restoreSaltLaboratory() {
  if (!current) return
  current.deactivate()
  current = null
  labSessionPersistence.initialize()
  if (saltCheckpoint) {
    applyLabSession(saltCheckpoint)
    saltCheckpoint = null
  }
  announceActive()
}

export function getActiveBenchAdapterSession(
  experimentId: string,
  definition?: { id: string; version: string },
) {
  return current?.isActive() &&
    current.adapter.core.experimentId === experimentId &&
    (!definition ||
      (current.adapter.core.id === definition.id &&
        current.adapter.core.version === definition.version))
    ? current
    : null
}
