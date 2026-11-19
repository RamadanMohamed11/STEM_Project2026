import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { benchControlClass } from '../lib/benchControlClass'

export function EsterificationControls({ session }: { session: BenchAdapterSession }) {
  const state = session.esterificationState()
  if (!state) return null
  return (
    <section className="my-3 space-y-2" aria-label="Water bath controls">
      <h2 className="font-semibold">Water Bath</h2>
      <button
        type="button"
        className={benchControlClass}
        disabled={!state.heating && session.activity()?.kind !== 'ester-reading'}
        onClick={session.toggleWaterBath}
      >
        {state.heating ? 'Switch Off Water Bath' : 'Start Water Bath'}
      </button>
      <p>
        {state.heating
          ? state.settled
            ? 'The amount has settled. Switch off the bath.'
            : 'The protected tube is warming.'
          : state.temperatureC > 35
            ? 'Bath off. Let the tube cool.'
            : 'Bath off. The tube is cool.'}{' '}
        Sample temperature: {state.temperatureC.toFixed(1)} °C.
      </p>
      <p className="text-xs text-white/80">
        The bath warms the virtual mixture without a flame. Use the model reading to compare the two
        stages.
      </p>
    </section>
  )
}
