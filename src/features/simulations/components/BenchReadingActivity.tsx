import { PrecipitateReading } from './PrecipitationActivity'
import { TemperatureActivity } from './CalorimetryActivity'
import { ConductivityReading } from './ConductivityActivity'
import { GasPairReading } from './CatalysisActivity'
import { FlameReading, PhaseReading } from './BenchProtocolActivities'
import { BuretteActivity } from './TitrationActivity'
import { OpticalActivity } from './OpticalActivity'
import { ModelReading } from './ModelReading'
import { CellReading } from './ElectrochemicalActivity'
import { OrganicAssayReading } from './OrganicAssayActivity'
import { useState } from 'react'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import type { BenchReadingActivity as Activity } from '../lib/benchAdapter'
import { indicatorNames, type IndicatorId, type PhGroup } from '../lib/indicators'
import { PH_CHART } from '../lib/measurementLog'

import { benchControlClass } from '../lib/benchControlClass'

export function BenchReadingActivity({
  session,
  activity,
  disabled,
}: {
  session: BenchAdapterSession
  activity: Activity
  disabled: boolean
}) {
  if (activity.kind === 'assay-reading')
    return <OrganicAssayReading session={session} activity={activity} disabled={disabled} />
  if (activity.kind === 'cell-reading')
    return <CellReading session={session} activity={activity} disabled={disabled} />
  if (activity.kind === 'ester-reading') {
    const result = session.esterificationState()
    return (
      <ModelReading
        label="Ethyl Acetate Amount (mmol)"
        display={
          result?.ready
            ? `Estimated ethyl acetate: ${result.productMmol.toFixed(1)} mmol.`
            : 'Warm the sample until the amount settles, then let it cool.'
        }
        disabled={disabled || !result?.ready}
        onRecord={(value) => session.recordReading({ kind: 'ester-reading', value })}
      />
    )
  }
  if (activity.kind === 'complex-reading') {
    const result = session.equilibriumResult()
    const stable = !!result && Math.abs(result.extent) <= 0.000001
    return (
      <ModelReading
        label="Complex Concentration (mmol/L)"
        display={
          stable
            ? `Calculated red complex: ${result.concentrationMm.toFixed(3)} mmol/L.`
            : 'Waiting for equilibrium.'
        }
        disabled={disabled || !stable}
        onRecord={(value) => session.recordReading({ kind: 'complex-reading', value })}
      />
    )
  }
  if (activity.kind === 'precipitate')
    return <PrecipitateReading session={session} activity={activity} disabled={disabled} />
  if (activity.kind === 'gas-pair') return <GasPairReading session={session} disabled={disabled} />
  if (activity.kind === 'conductivity')
    return <ConductivityReading session={session} disabled={disabled} />
  if (activity.kind === 'flame') return <FlameReading session={session} disabled={disabled} />
  if (activity.kind === 'phase')
    return <PhaseReading session={session} containerId={activity.containerId} disabled={disabled} />
  if (activity.kind === 'temperature')
    return (
      <TemperatureActivity
        session={session}
        containerId={activity.containerId}
        disabled={disabled}
      />
    )
  if (activity.kind === 'burette')
    return <BuretteActivity session={session} activity={activity} disabled={disabled} />
  if (activity.kind === 'optical')
    return (
      <OpticalActivity session={session} containerId={activity.containerId} disabled={disabled} />
    )
  return activity.kind === 'volume' ? (
    <VolumeActivity session={session} activity={activity} disabled={disabled} />
  ) : (
    <IndicatorActivity session={session} activity={activity} disabled={disabled} />
  )
}

function VolumeActivity({
  session,
  activity,
  disabled,
}: {
  session: BenchAdapterSession
  activity: Extract<Activity, { kind: 'volume' }>
  disabled: boolean
}) {
  const [eye, setEye] = useState('above')
  const [edge, setEdge] = useState('top')
  const [value, setValue] = useState('')
  const volume = session.readings().find((r) => r.id === activity.containerId)?.volumeMl ?? 0
  const y = (v: number) => 250 - v * 2.2
  const bottom = y(volume)
  const lower = Math.floor(volume / activity.graduationMl) * activity.graduationMl
  return (
    <div className="my-3 grid gap-3 sm:grid-cols-[180px_1fr]">
      <svg
        viewBox="0 0 180 280"
        className="mx-auto h-56 max-w-full"
        role="img"
        aria-label={`Enlarged 100 mL cylinder. Bottom of the meniscus is between ${lower} and ${lower + activity.graduationMl} mL marks. Estimate between these marks.`}
      >
        <path d="M45 20 V250 H115 V20" fill="#152b41" stroke="white" strokeWidth="2" />
        <path
          d={`M46 ${bottom - 7} Q80 ${bottom + 7} 114 ${bottom - 7} V249 H46 Z`}
          fill="#75c6e5"
          fillOpacity="0.6"
        />
        {Array.from({ length: 51 }, (_, i) => i * 2).map((v) => (
          <g key={v}>
            <path d={`M45 ${y(v)} h${v % 10 === 0 ? 25 : 12}`} stroke="white" />
            {v % 10 === 0 && (
              <text x="120" y={y(v) + 4} fill="white" fontSize="11">
                {v}
              </text>
            )}
          </g>
        ))}
        <path
          d={`M5 ${bottom + (eye === 'above' ? -24 : eye === 'below' ? 24 : 0)} L80 ${bottom}`}
          stroke="#ffe59d"
          strokeDasharray="4 3"
        />
        <text x="70" y="272" fill="white" fontSize="12">
          mL
        </text>
      </svg>
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault()
          session.recordReading({
            kind: 'volume-reading',
            value: Number(value),
            eyeLevel: eye === 'level',
            bottom: edge === 'bottom',
          })
        }}
      >
        <h2 className="font-semibold">Read the Meniscus</h2>
        <p>
          Each small division is 2 mL. Estimate to the nearest 1 mL. Use the bottom of the curve at
          eye level.
        </p>
        <div className="flex flex-wrap gap-2">
          <label className="flex flex-col gap-1">
            Viewing Position
            <select
              className={benchControlClass}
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
              className={benchControlClass}
              value={edge}
              onChange={(e) => setEdge(e.target.value)}
            >
              <option value="top">Top</option>
              <option value="bottom">Bottom</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Your Reading (mL)
            <input
              className={benchControlClass + ' w-32'}
              type="number"
              aria-describedby="bench-action-message"
              required
              min="0"
              max="100"
              step="1"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </label>
          <button className={benchControlClass} disabled={disabled}>
            Record Reading
          </button>
        </div>
        <p className="text-xs text-white/80">
          The viewing line is a guide, not a calculated parallax error. The ±1 mL answer tolerance
          is for this activity, not a certified instrument accuracy.
        </p>
      </form>
    </div>
  )
}

function IndicatorActivity({
  session,
  activity,
  disabled,
}: {
  session: BenchAdapterSession
  activity: Extract<Activity, { kind: 'indicator' }>
  disabled: boolean
}) {
  const [indicator, setIndicator] = useState<IndicatorId>('universal-paper')
  const [test, setTest] = useState<ReturnType<BenchAdapterSession['testIndicator']>>(null)
  const [value, setValue] = useState('')
  const [group, setGroup] = useState<PhGroup | ''>('')
  return (
    <form
      className="my-3 space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (group) session.recordReading({ kind: 'indicator-reading', value: Number(value), group })
      }}
    >
      <h2 className="font-semibold">Test the Indicator</h2>
      <p>
        {session.adapter.ammonia
          ? 'Test the fountain solution after water has entered. Dissolved ammonia is a weak base. The paper gives an approximate pH.'
          : session.adapter.sodium
            ? 'Test only the finished sodium reaction solution after all metal is consumed. The paper gives an approximate pH.'
            : session.adapter.oxideComparison
              ? 'Prepared virtual samples: water, an MgO-derived suspension, and dissolved CO₂. Do not mix samples. Colors are a simplified guide.'
              : 'Prepared virtual samples: 0.001 M HCl, water, and 0.001 M NaOH. Do not mix samples. Colors are a simplified guide.'}
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1">
          Indicator
          <select
            className={benchControlClass}
            value={indicator}
            onChange={(e) => {
              setIndicator(e.target.value as IndicatorId)
              setTest(null)
            }}
          >
            {Object.entries(indicatorNames).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          className={benchControlClass}
          type="button"
          disabled={disabled}
          onClick={() => setTest(session.testIndicator(activity.containerId, indicator))}
        >
          Test Sample
        </button>
      </div>
      {test && (
        <div role="status" className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="h-11 w-11 shrink-0 rounded border border-white/50"
            style={{ backgroundColor: test.color }}
          />
          <p>
            {test.colorName}. {test.explanation}
          </p>
        </div>
      )}
      <div aria-label="Universal pH paper color chart" className="flex flex-wrap gap-1">
        {PH_CHART.map((color, i) => (
          <span key={i} className="inline-flex w-8 flex-col items-center">
            <span
              aria-hidden="true"
              style={{ backgroundColor: color }}
              className="h-5 w-full border border-white/50"
            />
            <span>{i}</span>
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1">
          Estimated pH
          <input
            className={benchControlClass + ' w-28'}
            required
            type="number"
            min="0"
            max="14"
            step="1"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1">
          Sample Group
          <select
            className={benchControlClass}
            required
            value={group}
            onChange={(e) => setGroup(e.target.value as PhGroup)}
          >
            <option value="">Choose a Group</option>
            <option value="acidic">Acidic</option>
            <option value="neutral">Neutral</option>
            <option value="basic">Basic</option>
          </select>
        </label>
        <button
          className={benchControlClass}
          disabled={disabled || !test || indicator !== 'universal-paper'}
        >
          Record Reading
        </button>
      </div>
      <p className="text-xs text-white/80">
        Use Universal pH Paper to record a whole-number estimate. Other indicators show ranges.
        Liquid-indicator swatches represent a separate trace test; they do not dye the stock or
        change its pH.
      </p>
    </form>
  )
}
