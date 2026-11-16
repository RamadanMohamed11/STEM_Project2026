import {
  evaluateCriteria,
  readVolumeMl,
  readTemperatureC,
  readPh,
  type LabState,
} from '../engine/core/index.ts'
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
import {
  labSessionPersistence,
  captureLabSession,
  applyLabSession,
} from './labSessionPersistence.ts'

import { indicatorResult, type IndicatorId } from '../lib/indicators.ts'
import { checkBenchReading, type ReadingCommand } from '../lib/benchReading.ts'

type Evidence = { stepId: string; kind: 'transfer' | 'observe'; readingId?: string }
interface BenchAdapterSnapshot {
  schemaVersion: 2
  kind: 'bench-adapter'
  experimentId: string
  definitionId: string
  definitionVersion: string
  evidence: Evidence[]
  resumeIssue: boolean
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
      s.schemaVersion !== 2 ||
      s.experimentId !== core.experimentId ||
      s.definitionId !== core.id ||
      s.definitionVersion !== core.version ||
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
              r.instrument === (activity.kind === 'volume' ? 'graduated-cylinder' : 'ph-paper'),
          )
        )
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
  let message = ''
  let timer: ReturnType<typeof setTimeout> | undefined
  let lastWrite = 0
  let disposers: (() => void)[] = []
  let pending: {
    from: string
    to: string
    before: Record<string, number>
    guided: boolean
  } | null = null
  let freeLab: LabState | null = null
  const listeners = new Set<() => void>()
  let paperTest: { id: string; contents: string } | null = null
  let revision = 0
  const publish = () => {
    revision++
    for (const listener of listeners) listener()
  }
  const matches = () => active && bench.getState().configuration === core.chemistry
  const completed = () =>
    matches() &&
    evidence.length === core.guidedSteps?.length &&
    !resumeIssue &&
    evaluateCriteria(core.chemistry, bench.getState().lab, core.successCriteria) &&
    evidence.every(
      (e) =>
        !adapter.activities?.[e.stepId] || log.getState().rows.some((r) => r.id === e.readingId),
    )
  const capture = (): BenchAdapterSnapshot => {
    const b = bench.getState(),
      s = scene.getState(),
      m = log.getState(),
      a = safety.getState()
    const layout = s.dragStart ?? s
    return {
      schemaVersion: 2,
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
      { stepId: step.id, kind: action.kind, ...(readingId ? { readingId } : {}) },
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
  const suspend = () => {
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
      const error = checkBenchReading(activity, command, core.chemistry, bench.getState().lab)
      if (error) {
        message = error
        publish()
        return false
      }
      const row = log
        .getState()
        .record(
          {
            instrument: activity.kind === 'volume' ? 'graduated-cylinder' : 'ph-paper',
            quantity: activity.kind === 'volume' ? 'volume' : 'pH',
            targetId: activity.containerId,
            targetLabel: core.chemistry.containers.find((c) => c.id === activity.containerId)!
              .label,
            value: command.value,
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
          volumeMl: readVolumeMl(core.chemistry, bench.getState().lab, c.id),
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
              guided: safety.getState().mode === 'guided',
            }
          if (!b.pour && p.pour && pending) {
            const operation = pending
            pending = null
            const action = core.guidedSteps?.[evidence.length]?.expectedAction
            if (
              operation.guided &&
              action?.kind === 'transfer' &&
              (b.lab.containers[operation.to]?.contents[action.substanceId] ?? 0) >
                (operation.before[action.substanceId] ?? 0)
            )
              validateAction({ kind: 'transfer', from: operation.from, to: operation.to })
          }
          if (b.lab !== p.lab && safety.getState().mode === 'free') resumeIssue = true
          if (b.lab !== p.lab || b.lit !== p.lit || b.spilledTotalMl !== p.spilledTotalMl) changed()
        }),
        scene.subscribe((s, p) => {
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
            if (s.mode === 'free') freeLab = bench.getState().lab
            else if (freeLab && freeLab !== bench.getState().lab) {
              resumeIssue = true
              pending = null
            }
          }
          if (s.mode !== p.mode || s.mistakes !== p.mistakes) changed()
        }),
        log.subscribe((s, p) => {
          if (s.rows !== p.rows || s.tare !== p.tare || s.stopwatch !== p.stopwatch) changed()
        }),
      ]
      publish()
    },
    dispatch(
      command:
        { kind: 'transfer'; from: string; to: string; volumeMl: number } | { kind: 'observe' },
    ) {
      if (!matches()) return false
      if (command.kind === 'observe') {
        const ok = validateAction(command)
        if (!ok) {
          message = 'Complete the current action and check the experiment conditions first.'
          publish()
        }
        return ok
      }
      if (
        !core.allowedEquipment.includes(command.from) ||
        !core.allowedEquipment.includes(command.to) ||
        !core.chemistry.containers.some((c) => c.id === command.from) ||
        !core.chemistry.containers.some((c) => c.id === command.to)
      )
        return false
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

export function activateBenchAdapter(adapter: BenchAdapterDefinition) {
  const issues = validateBenchAdapter(adapter)
  if (issues.length) throw new Error(`Unsupported laboratory adapter: ${issues.join(' ')}`)
  const key = `${adapter.core.experimentId}:${adapter.core.id}:${adapter.core.version}`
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
