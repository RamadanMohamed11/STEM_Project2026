import { useState } from 'react'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { benchControlClass } from '../lib/benchControlClass'

export function OpticalActivity({
  session,
  containerId,
  disabled,
}: {
  session: BenchAdapterSession
  containerId: string
  disabled: boolean
}) {
  const [choice, setChoice] = useState('')
  const light = session.lightState()
  const observation = session.opticalResult(containerId)
  const samples = session
    .readings()
    .filter((r) =>
      Object.values(session.adapter.activities ?? {}).some(
        (a) => a.kind === 'optical' && a.containerId === r.id,
      ),
    )
  return (
    <form
      className="my-3 space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        session.recordReading({ kind: 'optical-reading', value: Number(choice) })
      }}
    >
      <h2 className="font-semibold">Look at the Light Path</h2>
      <p>
        Use a side view. The thin yellow line is an aiming guide, not scattered light. Compare the
        brighter path inside the liquid.
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1">
          Aim at Sample
          <select
            aria-label="Aim at Sample"
            className={benchControlClass}
            value={light.targetId}
            onChange={(e) => session.setLight({ targetId: e.target.value })}
          >
            <option value="">Choose a Sample</option>
            {samples.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          Light Position
          <select
            aria-label="Light Position"
            className={benchControlClass}
            value={light.alignment}
            onChange={(e) => session.setLight({ alignment: e.target.value as 'above' | 'through' })}
          >
            <option value="above">Above Liquid</option>
            <option value="through">Through Liquid</option>
          </select>
        </label>
        <button
          type="button"
          className={benchControlClass}
          aria-pressed={light.on}
          onClick={() => session.setLight({ on: !light.on })}
        >
          {light.on ? 'Turn Light Off' : 'Turn Light On'}
        </button>
      </div>
      <p role="status">
        {!observation?.illuminated
          ? 'This sample is not lit through the liquid.'
          : observation.readilyVisible
            ? 'Side view: a clear light path is visible in this sample.'
            : 'Side view: the light path is hard to see in this sample.'}
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1">
          What Can You See?
          <select
            aria-label="What Can You See?"
            className={benchControlClass}
            required
            value={choice}
            aria-describedby="bench-action-message"
            onChange={(e) => setChoice(e.target.value)}
          >
            <option value="">Choose an Observation</option>
            <option value="0">Beam Not Readily Visible</option>
            <option value="1">Beam Readily Visible</option>
          </select>
        </label>
        <button className={benchControlClass} disabled={disabled}>
          Record Light Observation
        </button>
      </div>
      <p className="text-xs text-white/80">
        This is a qualitative model, not a turbidity meter. Clear solutions can scatter weakly. Beam
        visibility alone cannot identify every unknown mixture.
      </p>
    </form>
  )
}
