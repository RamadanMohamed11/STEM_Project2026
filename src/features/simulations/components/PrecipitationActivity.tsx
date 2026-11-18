import { useState } from 'react'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import type { BenchReadingActivity } from '../lib/benchAdapter'
import { benchControlClass as control } from '../lib/benchControlClass'

const precipitateNames = [
  'No Precipitate',
  'White Precipitate',
  'Blue Precipitate',
  'Green Precipitate',
  'Brown Precipitate',
]
const colors = ['transparent', '#ffffff', '#50a5ec', '#84ac82', '#9c5433']

export function PrecipitationControls({ session }: { session: BenchAdapterSession }) {
  const step = session.core.guidedSteps?.[session.status().stepIndex]
  const dose = session.adapter.precipitation?.doses[step?.id ?? '']
  return (
    <div className="my-2 space-y-2">
      <p>
        Prepared virtual samples. Never taste or smell chemicals. Keep all test mixtures for
        teacher-approved chemical waste collection.
      </p>
      {dose && (
        <button
          className={control}
          onClick={() => session.addTestReagent()}
          disabled={session.status().resumeIssue}
        >
          Add Test Reagent ({dose.toFixed(2)} mL)
        </button>
      )}
    </div>
  )
}

export function PrecipitateReading({
  session,
  activity,
  disabled,
}: {
  session: BenchAdapterSession
  activity: Extract<BenchReadingActivity, { kind: 'precipitate' }>
  disabled: boolean
}) {
  const [value, setValue] = useState('')
  const actual = session.precipitateResult(activity.containerId)
  return (
    <form
      className="my-3 space-y-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (value !== '')
          session.recordReading({ kind: 'precipitate-reading', value: Number(value) })
      }}
    >
      <h2 className="font-semibold">Observe the Sample</h2>
      <div
        className="flex items-center gap-3"
        role="img"
        aria-label={precipitateNames[actual?.colorCode ?? 0]}
      >
        <span
          aria-hidden="true"
          className="inline-block h-10 w-10 rounded border border-white/60"
          style={{ backgroundColor: colors[actual?.colorCode ?? 0] }}
        />
        <span>{precipitateNames[actual?.colorCode ?? 0]}</span>
      </div>
      <p className="text-xs text-white/80">
        The solid view follows material in the sample. Its size is enlarged for visibility. This is
        a qualitative observation, not a measured mass or proof that no ions remain.
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1">
          Your Observation
          <select
            className={control}
            required
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-label="Your Observation"
            aria-describedby="bench-action-message"
          >
            <option value="">Choose an observation</option>
            {precipitateNames.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button className={control} disabled={disabled || !actual?.ready}>
          Record Observation
        </button>
      </div>
    </form>
  )
}
