import { useId, useState } from 'react'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import type { BenchReadingActivity } from '../lib/benchAdapter'
import { benchControlClass as control } from '../lib/benchControlClass'

export function OrganicAssayControls({ session }: { session: BenchAdapterSession }) {
  const assay = session.assayState()
  if (!assay) return null
  return (
    <section aria-label="Heated test controls" className="my-3 space-y-2">
      <h2 className="font-semibold">Water and Carbon Dioxide Tests</h2>
      <div className="flex flex-wrap gap-2">
        <button
          className={control}
          disabled={
            assay.heating ||
            !assay.aligned ||
            !assay.wet ||
            (assay.connected && (assay.hot || assay.gasWaiting))
          }
          onClick={() => session.operateAssay('path')}
        >
          {assay.connected ? 'Isolate Test Path' : 'Connect Test Path'}
        </button>
        <button
          className={control}
          disabled={!assay.connected && !assay.heating}
          onClick={() => session.operateAssay('heater')}
        >
          {assay.heating ? 'Switch Heater Off' : 'Start Virtual Heater'}
        </button>
      </div>
      <p role="status">
        {assay.heating
          ? 'Virtual heater on.'
          : assay.hot
            ? 'Heater off. Tube is cooling.'
            : 'Heater off. Tube is cool.'}{' '}
        {assay.connected ? 'Test path connected.' : 'Test path isolated.'}
      </p>
      <p>
        Dry water test: {assay.moistureG >= 0.003 ? 'Blue region' : 'White'}. Limewater:{' '}
        {assay.carbonateG >= 0.008 ? 'Cloudy' : 'Clear'}.
      </p>
      <p className="text-xs text-white/80">
        The prepared virtual path tests for water first. Keep it connected until the heater is off,
        the tube is cool and gas transfer has stopped.
      </p>
    </section>
  )
}

export function OrganicAssayReading({
  session,
  activity,
  disabled,
}: {
  session: BenchAdapterSession
  activity: Extract<BenchReadingActivity, { kind: 'assay-reading' }>
  disabled: boolean
}) {
  const [observation, setObservation] = useState('')
  const observationId = useId()
  const water = activity.test === 'water'
  return (
    <form
      className="my-3 flex flex-wrap items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (observation)
          session.recordReading({ kind: 'assay-reading', value: Number(observation) })
      }}
    >
      <div className="flex flex-col gap-1">
        <label htmlFor={observationId}>
          {water ? 'Dry Water Test Observation' : 'Limewater Observation'}
        </label>
        <select
          id={observationId}
          className={control}
          value={observation}
          onChange={(event) => setObservation(event.target.value)}
          required
        >
          <option value="">Choose the change</option>
          <option value={water ? 2 : 1}>{water ? 'Stayed white' : 'Stayed clear'}</option>
          <option value={water ? 1 : 2}>{water ? 'Turned blue' : 'Turned cloudy'}</option>
        </select>
      </div>
      <button
        className={control}
        disabled={disabled || !observation || !session.assayState()?.ready}
      >
        Record Test Observation
      </button>
    </form>
  )
}
