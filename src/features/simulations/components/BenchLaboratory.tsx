import { PrecipitationControls } from './PrecipitationActivity'
import { useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Link } from 'react-router'
import { LaboratoryCanvas } from './LaboratoryCanvas'
import { LabOptionsMenu } from './LabOptionsMenu'
import { LabTour } from './LabTour'
import { AlertTriangle, ClipboardCheck, Compass, Info, ShieldAlert, Wrench, X } from 'lucide-react'
import { getExperimentPaths } from '@/app/paths'
import { getEquipmentCatalogItem } from '@/features/experiments/data/equipmentCatalog'
import { getExperimentToolsAndMaterials } from '@/features/experiments/data/experimentToolsAndMaterials'
import { mockExperiments } from '@/features/experiments/data/mockExperiments'
import { HazardAlert } from '@/features/safety/components/HazardAlert'
import { getHazards } from '@/features/safety/data/hazards'
import { getExperimentHazardIds } from '@/features/safety/lib/experimentHazards'
import { LabModeToggle, GogglesToggle, SafetyAlertToast } from './LabSafetyPanels'
import { SelectedBenchToolNote } from './SelectedBenchToolNote'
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
import { PrintableExperimentSummary } from './PrintableExperimentSummary'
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
import { formatReading, type MeasurementRow } from '../lib/measurementLog'
import type { BenchAdapterDefinition } from '../lib/benchAdapter'
import { LabTutorOverlay } from '@/features/ai/components/LabTutorOverlay'
import { getSuggestedQuestions, summarizeLabState } from '@/features/ai/lib/tutorContext'
import { getRecentTutorReadings } from '../lib/labTutorContext'
import { useLabSceneStore } from '../state/useLabSceneStore'
import { resolveEquipment } from '../three/sceneConfig'

const serverRevision = () => 0
const noMeasurementRows: readonly MeasurementRow[] = []
const controlClass =
  'min-h-11 rounded-lg border border-white/30 bg-[#1b3a6b] px-3 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-40'

function visibleBenchReadings(
  readings: ReturnType<BenchAdapterSession['readings']>,
  activity: ReturnType<BenchAdapterSession['activity']>,
) {
  return readings.filter(
    (reading) =>
      !['volume', 'burette'].includes(activity?.kind ?? '') || reading.id !== activity?.containerId,
  )
}

function benchReadingText(
  reading: ReturnType<BenchAdapterSession['readings']>[number],
  flame: boolean,
) {
  return reading.unit === 'g'
    ? `${reading.massG.toFixed(flame ? 3 : 2)} g`
    : `${reading.volumeMl.toFixed(1)} mL`
}

const resumeHint = 'The bench no longer matches the saved step. Reset the experiment to continue.'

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
  const [tutorOpen, setTutorOpen] = useState(false)
  const [toolsDrawerOpen, setToolsDrawerOpen] = useState(false)
  const [activeToolNoteId, setActiveToolNoteId] = useState<string | null>(null)
  const [hazardsExpanded, setHazardsExpanded] = useState(false)
  const [tourReplay, setTourReplay] = useState(0)

  const experimentMeta = mockExperiments.find((exp) => exp.id === session.core.experimentId)
  const toolsAndMaterials = getExperimentToolsAndMaterials(session.core.experimentId)
  const benchTools = toolsAndMaterials?.tools ?? []
  const hazardIds = getExperimentHazardIds(experimentMeta ?? {}, toolsAndMaterials?.materials)
  const activeHazards = getHazards(hazardIds)
  const activeCatalogTool = activeToolNoteId ? getEquipmentCatalogItem(activeToolNoteId) : undefined
  const experimentPaths = getExperimentPaths(session.core.experimentId)
  const tourAvailable = !development && !status.completed
  const replayTour = () => {
    setTutorOpen(false)
    setTourReplay((replays) => replays + 1)
  }
  const tutorStep = !development && mode === 'guided' && !status.completed ? step : undefined
  const getTutorLabState = () => {
    if (!session.isActive()) return undefined
    const current = session.status()
    const currentStep = session.core.guidedSteps?.[current.stepIndex]
    const currentReadings = session.readings()
    const placed = useLabSceneStore.getState().placedIds
    const activePour = useBenchLiquidsStore.getState().pour
    return summarizeLabState({
      mode: useLabSafetyStore.getState().mode,
      stepTitle: currentStep?.title,
      stepInstruction: current.resumeIssue ? resumeHint : currentStep?.instruction,
      statusNote: activePour
        ? 'A transfer is in progress. Wait for it to finish.'
        : current.message,
      stepNumber: Math.min(current.stepIndex + 1, current.totalSteps),
      totalSteps: current.totalSteps,
      completed: current.completed,
      placedEquipment: placed.map(
        (id) =>
          currentReadings.find((reading) => reading.id === id)?.label ??
          resolveEquipment(id)?.label ??
          id,
      ),
      liquids: {},
      substances: {},
      measurements: {},
      recordedReadings: getRecentTutorReadings(current.experimentId),
      visibleReadings: visibleBenchReadings(currentReadings, session.activity())
        .filter((reading) => placed.includes(reading.id))
        .map((reading) => `${reading.label} ${benchReadingText(reading, !!session.adapter.flame)}`),
    })
  }
  return (
    <div
      data-lab-workspace
      tabIndex={-1}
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
          {benchTools.length > 0 && (
            <button
              type="button"
              className={controlClass + ' inline-flex items-center gap-1.5'}
              aria-expanded={toolsDrawerOpen}
              onClick={() => {
                setToolsDrawerOpen((open) => !open)
                setHazardsExpanded(false)
              }}
            >
              <Wrench size={15} aria-hidden="true" />
              <span>Lab Tools ({benchTools.length})</span>
            </button>
          )}
          {activeHazards.length > 0 && (
            <button
              type="button"
              className="min-h-11 inline-flex items-center gap-1.5 rounded-lg border border-warning/50 bg-warning-soft px-3 text-xs font-bold text-warning-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              aria-expanded={hazardsExpanded}
              onClick={() => {
                setHazardsExpanded((open) => !open)
                setToolsDrawerOpen(false)
              }}
            >
              <AlertTriangle size={15} aria-hidden="true" />
              <span>Safety Alert ({activeHazards.length})</span>
            </button>
          )}
          <LabModeToggle />
          <GogglesToggle />
          {tourAvailable && (
            <button type="button" className={controlClass} onClick={replayTour}>
              Replay tour
            </button>
          )}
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
          actions={
            tourAvailable
              ? [
                  {
                    id: 'tour',
                    label: 'Replay tour',
                    icon: <Compass size={18} aria-hidden="true" />,
                    onSelect: replayTour,
                  },
                ]
              : []
          }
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
      {/* Contextual Hazard Warning Banner for Hazardous Reactions (Flammable / Gas / Pop / Corrosive / Hot) */}
      {activeHazards.length > 0 && (
        <div className="shrink-0 border-b border-white/15 bg-[#1b3a6b]/85 px-3 py-1.5 text-xs text-white sm:px-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-warning-soft px-2 py-0.5 text-[11px] font-bold text-warning-dark">
                <ShieldAlert size={13} aria-hidden="true" />
                <span>Hazard Precaution</span>
              </span>
              <span className="font-medium text-[#e8f1fa]">
                {activeHazards.map((h) => h.label).join(' · ')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setHazardsExpanded((open) => !open)}
              className="rounded-md border border-white/25 px-2.5 py-1 text-[11px] font-semibold text-[#cde1f2] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
            >
              {hazardsExpanded ? 'Hide Precautions' : 'View Safety Precautions'}
            </button>
          </div>
          {hazardsExpanded && (
            <div className="mt-2 max-h-48 overflow-y-auto pb-1">
              <HazardAlert hazardIds={hazardIds} />
            </div>
          )}
        </div>
      )}
      {/* Interactive Lab Tools & Tool Notes Strip */}
      {toolsDrawerOpen && benchTools.length > 0 && (
        <section
          aria-label="Experiment tools and usage notes"
          className="shrink-0 border-b border-white/20 bg-[#0d1b2a]/95 px-3 py-2.5 text-xs sm:px-4"
        >
          <div className="flex items-center justify-between gap-2 pb-2">
            <p className="font-semibold text-[#cde1f2]">
              Click any laboratory tool to inspect its name, primary use, and safe handling note:
            </p>
            <button
              type="button"
              onClick={() => {
                setToolsDrawerOpen(false)
                setActiveToolNoteId(null)
              }}
              aria-label="Close lab tools panel"
              className="rounded p-1 text-[#a8c5e0] hover:bg-white/10 hover:text-white"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {benchTools.map((tool) => {
              const selected = activeToolNoteId === tool.id
              return (
                <button
                  key={tool.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    setActiveToolNoteId((current) => (current === tool.id ? null : tool.id))
                  }
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-white ${
                    selected
                      ? 'border-[#a8c5e0] bg-[#3d5a80] text-white'
                      : 'border-white/20 bg-[#1b3a6b]/70 text-[#e8f1fa] hover:bg-[#1b3a6b]'
                  }`}
                >
                  <Info size={13} aria-hidden="true" />
                  <span>{tool.name}</span>
                </button>
              )
            })}
          </div>
          {activeCatalogTool && (
            <div
              role="region"
              aria-label={`${activeCatalogTool.name} note`}
              className="mt-2.5 rounded-xl border border-[#cde1f2] bg-white p-3.5 text-[#0d1b2a] shadow-lg"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[#0d1b2a]">{activeCatalogTool.name}</p>
                  {activeCatalogTool.specification && (
                    <p className="text-[11px] font-medium text-[#3d5a80]">
                      {activeCatalogTool.specification}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveToolNoteId(null)}
                  aria-label="Close tool note"
                  className="rounded p-1 text-[#3d5a80] hover:bg-[#e8f1fa]"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <div className="rounded-lg bg-[#e8f1fa]/75 p-2.5">
                  <p className="font-semibold text-[#0d1b2a]">Primary Use</p>
                  <p className="mt-0.5 text-[#3d5a80]">{activeCatalogTool.use}</p>
                </div>
                <div className="rounded-lg bg-[#e8f1fa]/75 p-2.5">
                  <p className="font-semibold text-[#0d1b2a]">Safe Handling</p>
                  <p className="mt-0.5 text-[#3d5a80]">{activeCatalogTool.handling}</p>
                </div>
              </div>
              {activeCatalogTool.safetyNote && (
                <p className="mt-2 rounded-lg border border-warning/40 bg-warning-soft px-3 py-2 text-warning-dark">
                  <strong>Safety Precaution: </strong>
                  {activeCatalogTool.safetyNote}
                </p>
              )}
            </div>
          )}
        </section>
      )}
      <LabTour
        key={tourReplay}
        replay={tourReplay > 0}
        available={tourAvailable && !toolsDrawerOpen && !hazardsExpanded}
        suspended={optionsOpen || tutorOpen}
      />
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
        <SelectedBenchToolNote />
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
            {resumeHint}
          </p>
        )}
        {tutorStep && (
          <button
            type="button"
            className={controlClass + ' mt-2'}
            aria-controls="lab-ai-tutor"
            onClick={() => setTutorOpen(true)}
          >
            Help with this step
          </button>
        )}
        <dl className="my-2 flex flex-wrap gap-x-5 gap-y-1">
          {visibleBenchReadings(readings, activity).map((r) => (
            <div key={r.id}>
              <dt>{r.label}</dt>
              <dd>
                <output aria-label={`${r.label} ${r.unit === 'g' ? 'mass' : 'volume'}`}>
                  {benchReadingText(r, !!session.adapter.flame)}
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
            <>
              <Link className={controlClass + ' inline-flex items-center'} to={resultsPath}>
                View Results
              </Link>
              <Link
                className="min-h-11 inline-flex items-center gap-1.5 rounded-lg bg-[#3d5a80] px-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#1b3a6b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                to={experimentPaths.quiz}
              >
                <ClipboardCheck size={16} aria-hidden="true" />
                <span>Take Post-Experiment Quiz</span>
              </Link>
            </>
          )}
        </nav>
      </section>
      {!development && (
        <LabTutorOverlay
          open={tutorOpen}
          onClose={() => setTutorOpen(false)}
          experimentId={session.core.experimentId}
          experimentTitle={session.core.title}
          stage={tutorStep?.title}
          suggestions={getSuggestedQuestions({ surface: 'lab', completed: status.completed })}
          stepHelp={
            tutorStep && {
              title: tutorStep.title,
              instruction: status.resumeIssue ? resumeHint : tutorStep.instruction,
            }
          }
          getLabState={getTutorLabState}
        />
      )}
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
  const rows = useMeasurementLogStore((state) =>
    state.experimentId === adapter.core.experimentId ? state.rows : noMeasurementRows,
  )
  const completed = session && status?.completed
  const benchResultPaths = getExperimentPaths(adapter.core.experimentId)
  const readings = completed
    ? session.readings().map((reading) => ({
        id: reading.id,
        label: reading.label,
        value: `${benchReadingText(reading, Boolean(adapter.flame))} · ${reading.temperatureC.toFixed(1)} °C`,
      }))
    : []
  return (
    <section className="mx-auto max-w-3xl space-y-5 p-6 text-ink">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">Experiment Results</h1>
          <p>{adapter.core.title}</p>
        </div>
        {session && (
          <PrintableExperimentSummary
            experimentId={adapter.core.experimentId}
            title={adapter.core.title}
            completed={Boolean(completed)}
            readings={readings}
          >
            {completed && <BenchLearningResults session={session} />}
          </PrintableExperimentSummary>
        )}
      </header>
      {completed ? (
        <>
          <h2 className="text-xl font-semibold">Experiment completed — Results</h2>
          <dl className="space-y-3">
            {readings.map((reading) => (
              <div key={reading.id}>
                <dt>{reading.label}</dt>
                <dd>{reading.value}</dd>
              </div>
            ))}
          </dl>
          <BenchLearningResults session={session} />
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
          <div className="rounded-2xl border border-line-strong/45 bg-gradient-to-br from-white via-white to-teal-soft/55 p-5 shadow-xs space-y-3">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-teal-dark">
                Post-Experiment Assessment
              </p>
              <h3 className="text-lg font-bold text-navy">
                Test Your Understanding with Multiple-Choice Questions
              </h3>
              <p className="text-sm text-slate">
                Answer practice multiple-choice questions on {adapter.core.title}, review scientific
                explanations, and see your score and performance level.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={benchResultPaths.quiz}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-dark focus-visible:outline-teal"
              >
                <ClipboardCheck size={16} aria-hidden="true" />
                <span>Start Post-Experiment Quiz</span>
              </Link>
              <Link
                to={benchResultPaths.details}
                className="inline-flex min-h-11 items-center rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:bg-canvas focus-visible:outline-teal"
              >
                Back to Details
              </Link>
            </div>
          </div>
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
