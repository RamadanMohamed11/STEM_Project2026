import { useState } from 'react'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { benchControlClass as control } from '../lib/benchControlClass'
import { useBenchLiquidsStore } from '../state/useBenchLiquidsStore'
import { readGasVolumeMl } from '../engine/core/gasCollection'

export function CatalysisControls({ session }: { session: BenchAdapterSession }) {
  const lab = useBenchLiquidsStore((s) => s.lab),
    k = session.adapter.kinetics!
  return (
    <section className="my-3 space-y-2" aria-label="Catalyst comparison">
      <h2 className="font-semibold">Compare Oxygen Collection</h2>
      <p>
        Two prepared 20 mL samples, each 0.5% w/v H₂O₂. The gas paths and freely moving syringes are
        supplied connected. Keep outlets clear and oxygen away from flames. Real work needs
        teacher-reviewed instructions.
      </p>
      <div className="flex flex-wrap gap-3">
        <p>
          Control:{' '}
          <output aria-label="Control gas volume">
            {readGasVolumeMl(session.core.chemistry, lab, k.controlSyringeId).toFixed(1)}
          </output>{' '}
          mL.
        </p>
        <p>
          With catalyst:{' '}
          <output aria-label="Catalyst gas volume">
            {readGasVolumeMl(session.core.chemistry, lab, k.catalysedSyringeId).toFixed(1)}
          </output>{' '}
          mL.
        </p>
      </div>
      <button className={control} onClick={() => session.addCatalyst()}>
        Add Prepared MnO₂ (0.050 g)
      </button>
      <p>
        Active model time: <output aria-label="Active model time">{lab.timeS.toFixed(1)}</output> s.
        MnO₂ in catalyst flask:{' '}
        {(lab.containers[k.catalysedId]?.contents[k.catalystId] ?? 0).toFixed(3)} g.
      </p>
      <p className="text-xs text-white/80">
        Volumes are model syringe readings at 25 °C and 101.325 kPa, to 0.1 mL. Rates are
        illustrative first-order paths, not measured constants. The model is isothermal: reaction
        heat, stock aging, dissolved oxygen and real leaks are omitted. Catalyst mass is retained;
        filtering, recovery and composition testing are not included. A catalyst changes speed, not
        the theoretical final oxygen amount.
      </p>
    </section>
  )
}
export function GasPairReading({
  session,
  disabled,
}: {
  session: BenchAdapterSession
  disabled: boolean
}) {
  const [first, setFirst] = useState(''),
    [second, setSecond] = useState(''),
    held = session.gasCapture()
  return (
    <section className="my-3 space-y-2" aria-label="Record syringe readings">
      <button className={control} disabled={disabled} onClick={() => session.captureGasReadings()}>
        Capture Both Readings
      </button>
      {held && (
        <p role="status">
          Held at {held.timeS.toFixed(1)} model seconds: control{' '}
          <output aria-label="Held control volume">{held.first.toFixed(1)}</output> mL; catalyst{' '}
          <output aria-label="Held catalyst volume">{held.second.toFixed(1)}</output> mL. The
          reaction continues while you enter these captured readings.
        </p>
      )}
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          session.recordReading({
            kind: 'gas-pair-reading',
            value: Number(first),
            secondValue: Number(second),
          })
        }}
      >
        <label className="flex flex-col gap-1">
          Your Control Reading (mL)
          <input
            className={control + ' w-36'}
            aria-describedby="bench-action-message"
            type="number"
            min="0"
            max="100"
            step="0.1"
            required
            value={first}
            onChange={(e) => setFirst(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1">
          Your Catalyst Reading (mL)
          <input
            className={control + ' w-36'}
            aria-describedby="bench-action-message"
            type="number"
            min="0"
            max="100"
            step="0.1"
            required
            value={second}
            onChange={(e) => setSecond(e.target.value)}
          />
        </label>
        <button className={control} disabled={disabled || !held}>
          Record Syringe Readings
        </button>
      </form>
    </section>
  )
}
