import { useState } from 'react'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { useBenchLiquidsStore as bench } from '../state/useBenchLiquidsStore'
import { benchControlClass as control } from '../lib/benchControlClass'
import { FLAME_COLORS, LAYER_COLORS } from '../lib/protocolObservations'

export function NeutralizationControls({ session }: { session: BenchAdapterSession }) {
  const id = session.adapter.neutralization!.cupId
  const open = bench((s) => s.lidOpenIds.includes(id))
  return (
    <section aria-label="Neutralization cup" className="my-3 space-y-2">
      <h2 className="font-semibold">Heat of Neutralization</h2>
      <p>
        Prepared 50 mL acid and base stocks, each nominally 1.0 M. Record both starting temperatures
        before mixing. Heat begins during the real transfer.
      </p>
      <button
        className={control}
        aria-pressed={open}
        onClick={() => bench.getState().setLid(id, !open)}
      >
        {open ? 'Close' : 'Open'} Cup Lid
      </button>
      <p className="text-xs text-white/80">
        Model heat capacity: solution 4.18 J/g·°C, cup 10 J/°C. Dilution heat and volume contraction
        are omitted; this is not a real preparation guide.
      </p>
    </section>
  )
}
export function FlameControls({ session }: { session: BenchAdapterSession }) {
  const f = session.adapter.flame!,
    lit = bench((s) => s.lit.includes(f.burnerId)),
    temperature = bench((s) => (s.lab.containers[f.loopId]?.temperatureC ?? 25).toFixed(1))
  const result = session.flameResult()!
  return (
    <section aria-label="Flame test tools" className="my-3 space-y-2">
      <h2 className="font-semibold">Prepared Trace Samples</h2>
      <div className="flex flex-wrap gap-2">
        {f.samples.map((s) => (
          <button
            key={s.id}
            className={control}
            onClick={() => session.transferFlameTrace(s.stockId)}
          >
            Load {s.label}
          </button>
        ))}
        <button
          className={control}
          aria-pressed={lit}
          onClick={() => bench.getState().setLit(f.burnerId, !lit)}
        >
          {lit ? 'Put Out' : 'Light'} Burner
        </button>
        <button className={control} onClick={() => session.holdFlameLoop(true)}>
          Hold Loop in Flame
        </button>
        <button className={control} onClick={() => session.holdFlameLoop(false)}>
          Move Loop to Rest
        </button>
        <button className={control} onClick={() => session.transferFlameTrace()}>
          Clear Used Trace
        </button>
      </div>
      <p role="status">
        Loop model temperature:{' '}
        <output aria-label="Loop model temperature">{temperature} °C</output>. Hot exposure:{' '}
        {Math.min(f.exposureSeconds, result.exposureS).toFixed(1)} / {f.exposureSeconds} model
        seconds.
      </p>
      <p role="status">Observed flame: {result.colorName}.</p>
      <p className="text-xs text-white/80">
        Handle controls use an insulated handle. Put out the burner and cool below 50 °C before
        clearing. Used material goes to the waste dish; it is not erased. The model shows emission
        without bulk salt decomposition or chlorine production. Temperatures, exposure time and
        colors are schematic. No concentrated acid cleaning is simulated.
      </p>
    </section>
  )
}
export function FlameReading({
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
        session.recordReading({ kind: 'flame-reading', value: Number(value) })
      }}
    >
      <label className="flex flex-col gap-1">
        Observed Flame Color
        <select
          className={control}
          aria-label="Observed Flame Color"
          required
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-describedby="bench-action-message"
        >
          <option value="">Choose a Color</option>
          {[1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {FLAME_COLORS[n]}
            </option>
          ))}
        </select>
      </label>
      <button className={control} disabled={disabled}>
        Record Flame Observation
      </button>
    </form>
  )
}
export function PhaseControls({ session }: { session: BenchAdapterSession }) {
  const t = session.currentDisplacementTrial()!,
    mixing = bench((s) => s.stirring.includes(t.sampleId))
  const original = session.adapter.displacement!.species.find(
    (s) => s.aqueousId === t.halogenId + '-aq',
  )!
  return (
    <section aria-label="Halogen trial tools" className="my-3 space-y-2">
      <h2 className="font-semibold">{t.label}</h2>
      <p>
        Original halogen: {t.halogenId === 'i2' ? 'brown' : original.colorName.toLowerCase()} in
        water; {original.colorName.toLowerCase()} in cyclohexane. Compare the final color with this
        reference before deciding whether displacement occurred.
      </p>
      <div className="flex flex-wrap gap-2">
        <button className={control} onClick={() => session.addHalogen()}>
          Add Halogen (0.40 mL)
        </button>
        <button
          className={control}
          aria-pressed={mixing}
          onClick={() => bench.getState().setStirring(t.sampleId, !mixing)}
        >
          {mixing ? 'Stop' : 'Start'} Mixing
        </button>
      </div>
      <p className="text-xs text-white/80">
        Use prepared virtual stocks. Cyclohexane forms the upper layer; water is below. No heating
        or flames. Real halogens need assessed ventilation and supplier instructions; solvent and
        halogen waste must be kept out of drains. No CCl₄ is used.
      </p>
    </section>
  )
}
export function PhaseReading({
  session,
  containerId,
  disabled,
}: {
  session: BenchAdapterSession
  containerId: string
  disabled: boolean
}) {
  const [value, setValue] = useState(''),
    [outcome, setOutcome] = useState('')
  const mixing = bench((s) => s.stirring.includes(containerId)),
    r = session.phaseResult(containerId)
  return (
    <form
      className="my-3 space-y-2"
      onSubmit={(e) => {
        e.preventDefault()
        session.recordReading({
          kind: 'phase-reading',
          value: Number(value),
          reactionOccurred: outcome === 'reaction',
        })
      }}
    >
      <h2 className="font-semibold">Read the Two Layers</h2>
      <div className="flex items-center gap-3">
        <svg
          viewBox="0 0 90 140"
          className="h-32 w-20 shrink-0"
          role="img"
          aria-label={`Upper layer: ${r?.colorName ?? 'not ready'}. Colors are schematic.`}
        >
          <path d="M20 5 V112 Q45 150 70 112 V5" stroke="white" fill="none" />
          <path d="M21 108 Q45 144 69 108 V65 H21Z" fill="#b5d7ea" />
          <path d="M21 65 H69 V42 H21Z" fill={r?.color ?? '#e6edf3'} />
        </svg>
        <p role="status">
          {mixing
            ? 'Mixing the sample. Stop mixing before reading.'
            : r?.ready
              ? `Upper layer: ${r.colorName}. Compare this with the original halogen color.`
              : 'The layers are not ready. Start Mixing and allow the model transfer to finish, then stop.'}
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1">
          Upper-Layer Color
          <select
            className={control}
            aria-label="Upper-Layer Color"
            value={value}
            required
            onChange={(e) => setValue(e.target.value)}
          >
            <option value="">Choose a Color</option>
            {[1, 2, 3].map((n) => (
              <option key={n} value={n}>
                {LAYER_COLORS[n]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          Reaction Outcome
          <select
            className={control}
            aria-label="Reaction Outcome"
            required
            value={outcome}
            onChange={(e) => setOutcome(e.target.value)}
          >
            <option value="">Choose an Outcome</option>
            <option value="reaction">Displacement</option>
            <option value="none">No Displacement</option>
          </select>
        </label>
        <button className={control} disabled={disabled}>
          Record Layer Observation
        </button>
      </div>
      <p className="text-xs text-white/80">
        Color alone does not prove a reaction. Orange or violet can be the original halogen in a
        no-reaction trial. Layer partition and color strength are qualitative models, not measured
        distribution constants or concentrations.
      </p>
    </form>
  )
}
