import { useState } from 'react'
import { useBenchLiquidsStore } from '../state/useBenchLiquidsStore'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { benchControlClass as control } from '../lib/benchControlClass'

export function CalorimetryControls({ session }: { session: BenchAdapterSession }) {
  const lids = useBenchLiquidsStore((s) => s.lidOpenIds),
    stirring = useBenchLiquidsStore((s) => s.stirring)
  return (
    <section aria-label="Calorimeter tools" className="my-3 space-y-3">
      <h2 className="font-semibold">Two Separate Heat Trials</h2>
      <p>
        Each trial uses 100 mL water and a pre-weighed 4 g virtual portion. Add solid to water in
        small portions. Never mix the two solutes.
      </p>
      {session.adapter.calorimetry!.trials.map((t) => (
        <div key={t.id} className="flex flex-wrap items-center gap-2">
          <span className="w-24 font-semibold">{t.label} Cup</span>
          <button
            className={control}
            aria-pressed={lids.includes(t.cupId)}
            onClick={() => useBenchLiquidsStore.getState().setLid(t.cupId, !lids.includes(t.cupId))}
          >
            {lids.includes(t.cupId) ? 'Close' : 'Open'} {t.label} Lid
          </button>
          <button className={control} onClick={() => session.addSolid(t.stockId, t.cupId, 1)}>
            Add 1 g {t.label}
          </button>
          <button
            className={control}
            disabled={lids.includes(t.cupId)}
            aria-pressed={stirring.includes(t.cupId)}
            onClick={() =>
              useBenchLiquidsStore.getState().setStirring(t.cupId, !stirring.includes(t.cupId))
            }
          >
            {stirring.includes(t.cupId) ? 'Stop' : 'Start'} {t.label} Stirring
          </button>
        </div>
      ))}
      <p className="text-xs text-white/80">
        Virtual controls are not instructions for preparing real reagents. NaOH is corrosive; NH₄NO₃
        is an oxidizer. Keep away from flames and follow teacher-approved safety instructions for
        real work.
      </p>
    </section>
  )
}

export function TemperatureActivity({
  session,
  containerId,
  disabled,
}: {
  session: BenchAdapterSession
  containerId: string
  disabled: boolean
}) {
  const [value, setValue] = useState('')
  const temperature = useBenchLiquidsStore((s) =>
    (s.lab.containers[containerId]?.temperatureC ?? 25).toFixed(1),
  )
  const solid = useBenchLiquidsStore((s) => {
    const trial = session.adapter.calorimetry?.trials.find((t) => t.cupId === containerId)
    return trial ? (s.lab.containers[containerId]?.contents[trial.soluteId] ?? 0).toFixed(2) : null
  })
  return (
    <form
      className="my-3 space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        session.recordReading({ kind: 'temperature-reading', value: Number(value) })
      }}
    >
      <h2 className="font-semibold">Record the Thermometer</h2>
      <p>
        Current model thermometer:{' '}
        <output aria-label="Current model temperature">{temperature} °C</output>.{' '}
        {solid !== null && <>Undissolved solid: {solid} g.</>}
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1">
          Your Temperature Reading (°C)
          <input
            className={control + ' w-36'}
            type="number"
            required
            step=".1"
            min="0"
            max="100"
            value={value}
            aria-describedby="bench-action-message"
            onChange={(e) => setValue(e.target.value)}
          />
        </label>
        <button className={control} disabled={disabled}>
          Record Temperature
        </button>
      </div>
      <p className="text-xs text-white/80">
        Record to the nearest 0.1 °C. Heat loss and reading time affect the result. The model uses
        solution mass, a specific heat of 4.18 J/g·°C, and cup heat capacity of 10 J/°C.
      </p>
    </form>
  )
}
