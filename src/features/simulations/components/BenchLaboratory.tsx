import { PrecipitationControls } from './PrecipitationActivity'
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
import { BenchLearningResults } from './BenchLearningResults'
import { CalorimetryControls } from './CalorimetryActivity'
import { ConductivityControls } from './ConductivityActivity'
import { ElectrochemicalControls } from './ElectrochemicalActivity'
import { OrganicAssayControls } from './OrganicAssayActivity'
import { EsterificationControls } from './EsterificationControls'
import { SodiumControls } from './SodiumActivity'
import { CatalysisControls } from './CatalysisActivity'
import { AmmoniaControls } from './AmmoniaActivity'
import { NeutralizationControls, FlameControls, PhaseControls } from './BenchProtocolActivities'
import { TitrationControls } from './TitrationActivity'
import { BenchReadingActivity } from './BenchReadingActivity'
import { useMeasurementLogStore } from '../state/useMeasurementLogStore'
import { formatReading } from '../lib/measurementLog'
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
      key={`${adapter.core.experimentId}:${adapter.core.version}`}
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
  const activity = session.activity()
  const step = session.core.guidedSteps?.[status.stepIndex]
  const expected = step?.expectedAction
  const showPour =
    !session.adapter.flame &&
    (mode === 'free' ||
      (session.adapter.neutralization ||
      session.adapter.displacement ||
      session.adapter.conductivity ||
      session.adapter.electrochemical ||
      session.adapter.organicAssay ||
      session.adapter.equilibrium ||
      session.adapter.esterification ||
      session.adapter.sodium ||
      session.adapter.ammonia ||
      session.adapter.kinetics ||
      session.adapter.precipitation
        ? expected?.kind === 'transfer' &&
          readings.some((r) => r.id === expected.from && r.unit === 'mL') &&
          expected.from !== session.adapter.precipitation?.reagentId &&
          !session.adapter.displacement?.trials.some((t) => t.halogenStockId === expected.from) &&
          !(session.adapter.sodium && expected.from === session.adapter.sodium.indicatorId) &&
          !(session.adapter.ammonia && expected.from === session.adapter.ammonia.indicatorId)
        : session.adapter.calorimetry
          ? expected?.kind === 'transfer' && expected.substanceId === 'water'
          : !session.adapter.titration || status.stepIndex === 0))
  const [custom, setCustom] = useState<{ from: string; to: string; amount: string } | null>(null)
  const from =
    custom?.from ??
    (expected?.kind === 'transfer' &&
    readings.some((r) => r.id === expected.from && r.unit === 'mL')
      ? expected.from
      : (readings.find((r) => r.unit === 'mL')?.id ?? ''))
  const to =
    custom?.to ??
    (expected?.kind === 'transfer' && readings.some((r) => r.id === expected.to && r.unit === 'mL')
      ? expected.to
      : (readings.filter((r) => r.unit === 'mL')[1]?.id ?? ''))
  const defaultAmount =
    expected?.kind === 'transfer' && status.stepIndex > 0
      ? Math.min(
          session.adapter.initialPourMl ?? 40,
          readings.find((r) => r.id === from)?.volumeMl ?? 0,
        )
      : (session.adapter.initialPourMl ?? 40)
  const amount =
    custom?.amount ?? String(session.adapter.transferAmountsMl?.[step?.id ?? ''] ?? defaultAmount)
  const update = (patch: Partial<{ from: string; to: string; amount: string }>) =>
    setCustom({ from, to, amount, ...patch })
  const [optionsOpen, setOptionsOpen] = useState(false)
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
          {readings
            .map(
              (r) =>
                `${r.label}: ${r.unit === 'g' ? r.massG.toFixed(session?.adapter.flame ? 3 : 2) + ' grams' : r.volumeMl.toFixed(1) + ' millilitres'}`,
            )
            .join('. ')}
          . Use the experiment controls to transfer liquid.
        </p>
        <LaboratoryCanvas
          adapter="bench"
          benchSession={session}
          descriptionId="adapter-bench-description"
        />
        <BenchLiquidsController session={session} />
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
          {readings
            .filter(
              (r) =>
                !['volume', 'burette'].includes(activity?.kind ?? '') ||
                r.id !== activity?.containerId,
            )
            .map((r) => (
              <div key={r.id}>
                <dt>{r.label}</dt>
                <dd>
                  <output aria-label={`${r.label} ${r.unit === 'g' ? 'mass' : 'volume'}`}>
                    {r.unit === 'g'
                      ? r.massG.toFixed(session?.adapter.flame ? 3 : 2)
                      : r.volumeMl.toFixed(1)}{' '}
                    {r.unit}
                  </output>
                </dd>
              </div>
            ))}
        </dl>
        {session.adapter.calorimetry && <CalorimetryControls session={session} />}
        {session.adapter.conductivity && <ConductivityControls session={session} />}
        {session.adapter.electrochemical && <ElectrochemicalControls session={session} />}
        {session.adapter.organicAssay && <OrganicAssayControls session={session} />}
        {session.adapter.esterification && <EsterificationControls session={session} />}
        {session.adapter.sodium && <SodiumControls session={session} />}
        {session.adapter.precipitation && <PrecipitationControls session={session} />}
        {session.adapter.kinetics && <CatalysisControls session={session} />}
        {session.adapter.ammonia && <AmmoniaControls session={session} />}
        {session.adapter.neutralization && <NeutralizationControls session={session} />}
        {session.adapter.flame && <FlameControls session={session} />}
        {session.adapter.displacement && <PhaseControls session={session} />}
        {session.adapter.titration && <TitrationControls session={session} />}
        {activity && (
          <BenchReadingActivity
            key={`${step?.id}:${status.restored}`}
            session={session}
            activity={activity}
            disabled={pouring || mode === 'free' || status.resumeIssue}
          />
        )}
        {showPour && (
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (session.dispatch({ kind: 'transfer', from, to, volumeMl: Number(amount) }))
                setCustom(null)
            }}
          >
            <label className="flex flex-col gap-1">
              From
              <select
                className={controlClass}
                value={from}
                onChange={(e) => update({ from: e.target.value })}
              >
                {readings
                  .filter((r) => r.unit === 'mL')
                  .map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              To
              <select
                className={controlClass}
                value={to}
                onChange={(e) => update({ to: e.target.value })}
              >
                {readings
                  .filter((r) => r.unit === 'mL')
                  .map((r) => (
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
                onChange={(e) => update({ amount: e.target.value })}
              />
            </label>
            <button className={controlClass} disabled={pouring || from === to}>
              Pour
            </button>
            {!activity && (
              <button
                type="button"
                className={controlClass}
                disabled={pouring || mode === 'free' || status.resumeIssue || status.completed}
                onClick={() => session.dispatch({ kind: 'observe' })}
              >
                Record Observation
              </button>
            )}
          </form>
        )}
        {session.adapter.ammonia && !showPour && !activity && expected?.kind === 'observe' && (
          <button
            type="button"
            className={controlClass}
            disabled={mode === 'free' || status.resumeIssue || status.completed}
            onClick={() => session.dispatch({ kind: 'observe' })}
          >
            Record Observation
          </button>
        )}
        <p id="bench-action-message" role="alert" className="mt-2">
          {status.message}
        </p>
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
  const rows = useMeasurementLogStore((s) => s.rows)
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
                  {r.unit === 'g'
                    ? r.massG.toFixed(session?.adapter.flame ? 3 : 2)
                    : r.volumeMl.toFixed(1)}{' '}
                  {r.unit} · {r.temperatureC.toFixed(1)} °C
                </dd>
              </div>
            ))}
          </dl>
          <BenchLearningResults session={session!} />
          <h2 className="text-xl font-semibold">Your Recorded Readings</h2>
          <ul className="space-y-2">
            {rows.map((r) => (
              <li key={r.id}>
                {r.targetLabel}: {formatReading(r.quantity, r.value)} (
                {r.instrument === 'light-source'
                  ? 'visual observation'
                  : r.instrument === 'ph-paper'
                    ? 'paper estimate'
                    : r.instrument === 'thermometer'
                      ? 'model thermometer reading'
                      : 'student estimate'}
                )
              </li>
            ))}
          </ul>
          <p>
            Volumes above are current model values. Your earlier readings are estimates. Values come
            from the simulation model. Quiz results are separate.
          </p>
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
