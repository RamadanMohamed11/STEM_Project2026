import { useState } from 'react'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { benchControlClass as control } from '../lib/benchControlClass'

export function ConductivityControls({ session }: { session: BenchAdapterSession }) {
  const c = session.circuitState(),
    result = session.conductivityResult(),
    config = session.adapter.conductivity!
  const [target, setTarget] = useState(config.sampleIds[0])
  return (
    <section aria-label="Conductivity circuit" className="my-3 space-y-2">
      <h2 className="font-semibold">Low-Voltage Conductivity Circuit</h2>
      <div className="flex flex-wrap items-end gap-2">
        <button
          className={control}
          aria-pressed={c.connected}
          onClick={() => session.operateCircuit('connect')}
        >
          {c.connected ? 'Disconnect' : 'Connect'} Circuit
        </button>
        <label className="flex flex-col gap-1">
          Test Beaker
          <select className={control} value={target} onChange={(e) => setTarget(e.target.value)}>
            {config.sampleIds.map((id) => (
              <option key={id} value={id}>
                {session.core.chemistry.containers.find((c) => c.id === id)?.label}
              </option>
            ))}
          </select>
        </label>
        <button className={control} onClick={() => session.operateCircuit('place', target)}>
          Place Electrodes
        </button>
        <button
          className={control}
          aria-pressed={c.powered}
          onClick={() => session.operateCircuit('power')}
        >
          {c.powered ? 'Switch Off' : 'Switch On'}
        </button>
        <button className={control} onClick={() => session.operateCircuit('lift')}>
          Lift Electrodes
        </button>
        <button className={control} onClick={() => session.operateCircuit('rinse')}>
          Rinse Electrodes (5 mL)
        </button>
      </div>
      <p role="status">
        {c.clean ? 'Electrodes clean.' : 'Rinse before the next sample.'}{' '}
        {result?.ready
          ? 'Circuit complete; electrodes in liquid.'
          : 'No reading: connect, immerse clean electrodes and switch on.'}
      </p>
      <p>
        Model conductivity:{' '}
        <output aria-label="Model conductivity">
          {result?.kappa === null || !result ? '—' : result.kappa.toFixed(3)}
        </output>{' '}
        mS/cm. Current: {result?.currentMa?.toFixed(3) ?? '—'} mA.
      </p>
      <p className="text-xs text-white/80">
        1.0 V RMS AC; assumed cell constant 1 cm⁻¹ at 25 °C. Dilute limiting-ion model, not
        calibrated equipment. Water and sugar may read 0.000 at this resolution; that does not mean
        absolutely zero conductivity. Electrode film and real AC frequency effects are omitted. No
        solid, molten or concentrated-acid tests are included.
      </p>
    </section>
  )
}
export function ConductivityReading({
  session,
  disabled,
}: {
  session: BenchAdapterSession
  disabled: boolean
}) {
  const [value, setValue] = useState('')
  return (
    <form
      className="my-3 flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        session.recordReading({ kind: 'conductivity-reading', value: Number(value) })
      }}
    >
      <label className="flex flex-col gap-1">
        Your Conductivity Reading (mS/cm)
        <input
          className={control + ' w-36'}
          aria-describedby="bench-action-message"
          type="number"
          min="0"
          max="100"
          step="0.001"
          required
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      <button className={control} disabled={disabled}>
        Record Conductivity
      </button>
    </form>
  )
}
