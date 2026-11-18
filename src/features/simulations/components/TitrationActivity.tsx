import { useState } from 'react'
import { readPh } from '../engine/core'
import { useBenchLiquidsStore } from '../state/useBenchLiquidsStore'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import type { BenchReadingActivity } from '../lib/benchAdapter'
import { indicatorResult } from '../lib/indicators'
import { benchControlClass as control } from '../lib/benchControlClass'

export function TitrationControls({ session }: { session: BenchAdapterSession }) {
  const config = session.adapter.titration!
  const stirring = useBenchLiquidsStore((s) => s.stirring.includes(config.flaskId))
  const ph = useBenchLiquidsStore((s) => readPh(s.definition, s.lab, config.flaskId))
  const state = session.titrationState()
  const present = useBenchLiquidsStore(
    (s) =>
      (s.lab.containers[config.flaskId]?.contents[
        config.indicatorSubstanceId ?? 'phenolphthalein-indicator'
      ] ?? 0) > 0,
  )
  const color =
    ph === null || !present ? null : indicatorResult(config.indicatorKind ?? 'phenolphthalein', ph)
  return (
    <section aria-label="Titration tools" className="my-3 space-y-2">
      <h2 className="font-semibold">Burette and Stopcock</h2>
      <p>
        {config.carbonateStandardM
          ? 'HCl titrates a prepared 25.00 mL, 0.0500 M carbonate aliquot. Methyl orange detects the second endpoint, near model pH 4.0. The first endpoint is not completion. Use small drops near the orange color change.'
          : '0.100 M NaOH titrates the prepared 20 mL acid aliquot. The tip is already primed. Use small drops near the color change.'}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          className={control}
          onClick={() => session.dispense(config.indicatorId, config.flaskId, config.indicatorMl)}
        >
          Add Indicator
        </button>
        <button
          className={control}
          aria-pressed={stirring}
          onClick={() => useBenchLiquidsStore.getState().setStirring(config.flaskId, !stirring)}
        >
          {stirring ? 'Stop Swirling' : 'Start Swirling'}
        </button>
        <button
          className={control}
          aria-pressed={state.valveOpen}
          onClick={() => session.setValve(!state.valveOpen)}
        >
          {state.valveOpen ? 'Close Stopcock' : 'Open Stopcock'}
        </button>
        {[1, 0.1, 0.02].map((ml) => (
          <button
            key={ml}
            className={control}
            disabled={!state.valveOpen}
            onClick={() => session.dispense(config.buretteId, config.flaskId, ml)}
          >
            {ml === 0.02 ? 'Add One Drop (0.02 mL)' : `Add ${ml} mL`}
          </button>
        ))}
      </div>
      {config.carbonateStandardM && ph !== null && (
        <p>
          Model pH: <output aria-label="Calculated model pH">{ph.toFixed(2)}</output>. This is a
          calculated teaching aid, not a meter reading. Dissolved CO₂ affects the endpoint; no
          boiling or precision standardization is simulated.
        </p>
      )}
      <p role="status">
        {color ? `Bulk sample: ${color.colorName}. ` : ''}
        {state.valveOpen
          ? 'Stopcock is open.'
          : `Stopcock is closed. Stable endpoint: ${Math.min(30, Math.floor(state.endpointSeconds))} / 30 model seconds.`}
      </p>
      <p className="text-xs text-white/80">
        One virtual drop is 0.02 mL; real drops vary. Swirling runs the mixing/reaction model.
        Overshooting the endpoint requires Reset Experiment.
      </p>
    </section>
  )
}

export function BuretteActivity({
  session,
  activity,
  disabled,
}: {
  session: BenchAdapterSession
  activity: Extract<BenchReadingActivity, { kind: 'burette' }>
  disabled: boolean
}) {
  const [value, setValue] = useState(''),
    [eye, setEye] = useState('above'),
    [edge, setEdge] = useState('top')
  const reading =
    50 - (session.readings().find((r) => r.id === activity.containerId)?.volumeMl ?? 50)
  const min = Math.max(0, Math.min(48, Math.floor(reading) - 0.5)),
    max = min + 2
  const y = (r: number) => 20 + ((r - min) / (max - min)) * 210
  const bottom = y(reading)
  return (
    <div className="my-3 grid gap-3 sm:grid-cols-[150px_1fr]">
      <svg
        viewBox="0 0 150 260"
        className="mx-auto h-60 max-w-full"
        role="img"
        aria-label={`Enlarged burette scale: numbers increase downward. Meniscus near ${Math.round(reading * 10) / 10} mL; estimate between the 0.1 mL marks.`}
      >
        <path d="M35 10 V240 H85 V10" fill="#152b41" stroke="white" />
        <path
          d={`M36 ${bottom - 5} Q60 ${bottom + 5} 84 ${bottom - 5} V239 H36Z`}
          fill="#75c6e5"
          fillOpacity=".6"
        />
        {Array.from({ length: 21 }, (_, i) => min + i / 10).map((r, i) => (
          <g key={i}>
            <path d={`M35 ${y(r)} h${i % 5 === 0 ? 25 : 12}`} stroke="white" />
            {i % 5 === 0 && (
              <text x="90" y={y(r) + 4} fill="white" fontSize="12">
                {r.toFixed(1)}
              </text>
            )}
          </g>
        ))}
        <text x="56" y="256" fill="white" fontSize="12">
          mL
        </text>
      </svg>
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault()
          session.recordReading({
            kind: 'burette-reading',
            value: Number(value),
            eyeLevel: eye === 'level',
            bottom: edge === 'bottom',
          })
        }}
      >
        <h2 className="font-semibold">
          {activity.phase === 'initial' ? 'Initial Burette Reading' : 'Final Burette Reading'}
        </h2>
        <p>
          Read downward from the top of the burette. Each small mark is 0.1 mL. Estimate to the
          nearest 0.05 mL.
        </p>
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1">
            Viewing Position
            <select
              aria-label="Viewing Position"
              className={control}
              value={eye}
              onChange={(e) => setEye(e.target.value)}
            >
              <option value="above">Above</option>
              <option value="level">Eye Level</option>
              <option value="below">Below</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Meniscus Edge
            <select
              aria-label="Meniscus Edge"
              className={control}
              value={edge}
              onChange={(e) => setEdge(e.target.value)}
            >
              <option value="top">Top</option>
              <option value="bottom">Bottom</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Your Burette Reading (mL)
            <input
              className={control + ' w-36'}
              type="number"
              min="0"
              max="50"
              step=".05"
              required
              value={value}
              aria-describedby="bench-action-message"
              onChange={(e) => setValue(e.target.value)}
            />
          </label>
          <button className={control} disabled={disabled}>
            Record Burette Reading
          </button>
        </div>
        <p className="text-xs text-white/80">
          The ±0.05 mL answer window is a teaching tolerance, not certified glassware accuracy. The
          {session.adapter.titration?.carbonateStandardM
            ? 'carbonate endpoint lies near the second equivalence point: two moles of HCl react per mole of Na₂CO₃. Retained CO₂ and reading uncertainty affect the estimate.'
            : 'indicator endpoint uses a small excess of base; equivalence means equal acid and base moles.'}
        </p>
      </form>
    </div>
  )
}
