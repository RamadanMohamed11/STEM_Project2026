import { useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Link } from 'react-router'
import { LaboratoryCanvas } from './LaboratoryCanvas'
import { LabOptionsMenu } from './LabOptionsMenu'
import { LabModeToggle, GogglesToggle, SafetyAlertToast } from './LabSafetyPanels'
import { BenchLiquidsController } from '../three/BenchLiquidsController'
import { useLabSafetyStore } from '../state/useLabSafetyStore'
import { useBenchLiquidsStore } from '../state/useBenchLiquidsStore'
import {
  activateBenchAdapter,
  getActiveBenchAdapterSession,
  getActiveBenchRevision,
  subscribeActiveBenchAdapter,
  hasActiveBenchAdapter,
  restoreSaltLaboratory,
  type BenchAdapterSession,
} from '../state/benchAdapterSession'
import type { BenchAdapterDefinition } from '../lib/benchAdapter'

const serverRevision = () => 0
const controlClass =
  'min-h-11 rounded-lg border border-white/30 bg-[#152b41] px-3 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-40'

/** Restore the original salt lease before any salt clocks/controllers mount. */
export function SaltLaboratoryBoundary({ children }: { children: ReactNode }) {
  useSyncExternalStore(subscribeActiveBenchAdapter, getActiveBenchRevision, serverRevision)
  useLayoutEffect(() => {
    restoreSaltLaboratory()
  }, [])
  if (hasActiveBenchAdapter()) return <p role="status">Restoring laboratory…</p>
  return children
}

export function BenchLaboratory({
  adapter,
  detailsPath,
  resultsPath,
  development = false,
}: {
  adapter: BenchAdapterDefinition
  detailsPath: string
  resultsPath: string
  development?: boolean
}) {
  useSyncExternalStore(subscribeActiveBenchAdapter, getActiveBenchRevision, serverRevision)
  useLayoutEffect(() => {
    const session = activateBenchAdapter(adapter)
    return () => session.suspend()
  }, [adapter])
  const session = getActiveBenchAdapterSession(adapter.core.experimentId, adapter.core)
  if (
    !session?.isActive() ||
    session.adapter.core.id !== adapter.core.id ||
    session.adapter.core.version !== adapter.core.version
  )
    return <p role="status">Preparing laboratory…</p>
  return (
    <ActiveBenchLaboratory
      session={session}
      detailsPath={detailsPath}
      resultsPath={resultsPath}
      development={development}
    />
  )
}

function ActiveBenchLaboratory({
  session,
  detailsPath,
  resultsPath,
  development,
}: {
  session: BenchAdapterSession
  detailsPath: string
  resultsPath: string
  development: boolean
}) {
  useSyncExternalStore(session.subscribe, session.getRevision, serverRevision)
  const mode = useLabSafetyStore((s) => s.mode)
  const pouring = useBenchLiquidsStore((s) => Boolean(s.pour))
  const status = session.status()
  const readings = session.readings()
  const [from, setFrom] = useState(readings[0]?.id ?? '')
  const [to, setTo] = useState(readings[1]?.id ?? '')
  const [amount, setAmount] = useState('40')
  const [optionsOpen, setOptionsOpen] = useState(false)
  const step = session.adapter.core.guidedSteps?.[status.stepIndex]
  return (
    <div
      data-lab-workspace
      className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#0d1b2a] text-white"
      aria-label="Immersive laboratory workspace"
    >
      <header className="relative z-25 flex shrink-0 items-center gap-2 border-b border-white/20 p-2 sm:px-4">
        <Link to={detailsPath} className={controlClass + ' inline-flex items-center'}>
          Back to Details
        </Link>
        <h1 className="min-w-0 flex-1 break-words text-sm font-semibold">
          {session.adapter.core.title}
        </h1>
        <div className="hidden gap-2 sm:flex">
          <LabModeToggle />
          <GogglesToggle />
        </div>
        <LabOptionsMenu
          open={optionsOpen}
          onOpenChange={setOptionsOpen}
          controls={
            <div className="space-y-3">
              <LabModeToggle touch />
              <GogglesToggle />
            </div>
          }
          actions={[]}
        />
      </header>
      {development && (
        <p className="shrink-0 px-3 py-1 text-xs text-white/80">
          Development adapter check. This is not the completed measurement lesson.
        </p>
      )}
      {status.restored && (
        <div className="flex shrink-0 items-center justify-between gap-2 px-3 text-sm">
          <p role="status">Your lab session was restored.</p>
          <button className={controlClass} onClick={() => session.dismissRestore()}>
            Dismiss
          </button>
        </div>
      )}
      <div className="relative min-h-0 flex-1">
        <p id="adapter-bench-description" className="sr-only">
          {readings.map((r) => `${r.label}: ${r.volumeMl.toFixed(1)} millilitres`).join('. ')}. Use
          the experiment controls to transfer liquid.
        </p>
        <LaboratoryCanvas adapter="bench" descriptionId="adapter-bench-description" />
        <BenchLiquidsController />
        <SafetyAlertToast />
      </div>
      <section
        aria-label="Experiment controls"
        className="max-h-[48dvh] shrink-0 overflow-y-auto border-t border-white/20 p-3 text-sm sm:max-h-[35dvh]"
      >
        <p role="status" aria-live="polite">
          {status.completed
            ? 'Experiment completed'
            : `${status.stepIndex} of ${status.totalSteps} steps validated`}
        </p>
        {mode === 'free' ? (
          <p>Free mode: guided steps are paused.</p>
        ) : (
          step && <p className="mt-1">{step.instruction}</p>
        )}
        {status.resumeIssue && (
          <p role="alert" className="mt-2">
            The bench no longer matches the saved step. Reset the experiment to continue.
          </p>
        )}
        <dl className="my-2 flex flex-wrap gap-x-5 gap-y-1">
          {readings.map((r) => (
            <div key={r.id}>
              <dt>{r.label}</dt>
              <dd>
                <output aria-label={`${r.label} volume`}>{r.volumeMl.toFixed(1)} mL</output>
              </dd>
            </div>
          ))}
        </dl>
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            session.dispatch({ kind: 'transfer', from, to, volumeMl: Number(amount) })
          }}
        >
          <label className="flex flex-col gap-1">
            From
            <select className={controlClass} value={from} onChange={(e) => setFrom(e.target.value)}>
              {readings.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            To
            <select className={controlClass} value={to} onChange={(e) => setTo(e.target.value)}>
              {readings.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Amount (mL)
            <input
              className={controlClass + ' w-24'}
              type="number"
              min="0.1"
              step="0.1"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>
          <button className={controlClass} disabled={pouring || from === to}>
            Pour
          </button>
          <button
            type="button"
            className={controlClass}
            disabled={pouring || mode === 'free' || status.resumeIssue || status.completed}
            onClick={() => session.dispatch({ kind: 'observe' })}
          >
            Record Observation
          </button>
        </form>
        {status.message && (
          <p role="alert" className="mt-2">
            {status.message}
          </p>
        )}
        <nav aria-label="Experiment actions" className="mt-2 flex flex-wrap gap-2">
          <button
            className={controlClass}
            onClick={() => {
              if (window.confirm('Reset this experiment and clear its saved session?'))
                session.reset()
            }}
          >
            Reset Experiment
          </button>
          {status.completed && (
            <Link className={controlClass + ' inline-flex items-center'} to={resultsPath}>
              View Results
            </Link>
          )}
        </nav>
      </section>
    </div>
  )
}

/** Reads the same engine and validated evidence; visiting results never dispatches an action. */
export function BenchAdapterResults({
  adapter,
  laboratoryPath,
}: {
  adapter: BenchAdapterDefinition
  laboratoryPath: string
}) {
  useSyncExternalStore(subscribeActiveBenchAdapter, getActiveBenchRevision, serverRevision)
  const session = getActiveBenchAdapterSession(adapter.core.experimentId, adapter.core)
  useSyncExternalStore(
    session?.subscribe ?? (() => () => {}),
    session?.getRevision ?? serverRevision,
    serverRevision,
  )
  const status = session?.status()
  return (
    <section className="mx-auto max-w-3xl space-y-5 p-6 text-ink">
      <h1 className="text-2xl font-semibold">Experiment Results</h1>
      <p>{adapter.core.title}</p>
      {status?.completed ? (
        <>
          <h2 className="text-xl font-semibold">Experiment completed — Results</h2>
          <dl className="space-y-3">
            {session!.readings().map((r) => (
              <div key={r.id}>
                <dt>{r.label}</dt>
                <dd>
                  {r.volumeMl.toFixed(1)} mL · {r.temperatureC.toFixed(1)} °C
                </dd>
              </div>
            ))}
          </dl>
          <p>Values come from the simulation model. Quiz results are separate.</p>
        </>
      ) : (
        <p>
          No Experiment Results Yet. Open the lab to restore this session or complete its actions.
        </p>
      )}
      <Link
        className="inline-flex min-h-11 items-center font-semibold text-teal-dark underline"
        to={laboratoryPath}
      >
        Back to Laboratory
      </Link>
    </section>
  )
}
