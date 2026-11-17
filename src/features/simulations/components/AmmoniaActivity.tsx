import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { benchControlClass as control } from '../lib/benchControlClass'
import { useBenchLiquidsStore } from '../state/useBenchLiquidsStore'
import { readVolumeMl } from '../engine/core/index'

export function AmmoniaControls({ session }: { session: BenchAdapterSession }) {
  const a = session.adapter.ammonia!,
    b = useBenchLiquidsStore((s) => s.lab),
    lit = useBenchLiquidsStore((s) => s.lit.includes(a.burnerId)),
    g = session.ammoniaState()
  const nh3 = b.containers[a.collectorId]?.contents['ammonia-gas'] ?? 0,
    air = b.containers[a.collectorId]?.contents.air ?? 0,
    moles = nh3 / 17.031 + air / 28.97
  const actions = [
    ['extract', g.extracting ? 'Virtual Extraction On' : 'Start Virtual Extraction'],
    ['connect', 'Connect Vented Apparatus'],
    ['indicator', 'Add Indicator (0.04 mL)'],
    ['load', 'Load Prepared NH₄Cl'],
    ['heat', lit ? 'Stop Heating' : 'Warm Generator'],
    ['isolate', 'Isolate Collection Flask'],
    ['jet', 'Connect Water Jet'],
    ['inject', 'Inject 1 mL Water'],
  ] as const
  return (
    <section className="my-3 space-y-2" aria-label="Ammonia apparatus">
      <h2 className="font-semibold">Vented Gas Collection and Fountain</h2>
      <p>
        Virtual teacher demonstration only. Prepared charges and a secured thick-wall flask are
        supplied. A real setup needs specialist review and a working fume hood. Never smell ammonia,
        heat a sealed system or try this at home.
      </p>
      <div className="flex flex-wrap gap-2">
        {actions.map(([id, label]) => (
          <button
            key={id}
            className={control}
            onClick={() => session.operateAmmonia(id)}
            aria-pressed={id === 'extract' ? g.extracting : id === 'heat' ? lit : undefined}
          >
            {label}
          </button>
        ))}
      </div>
      <p role="status">
        Apparatus: {g.phase}. Generator outlet: virtual hood.{' '}
        {g.triggered ? 'Water trigger used.' : 'Water trigger not used.'}
      </p>
      <p>
        Generator:{' '}
        <output aria-label="Generator model temperature">
          {(b.containers[a.generatorId]?.temperatureC ?? 25).toFixed(1)}
        </output>{' '}
        °C. Flask pressure:{' '}
        <output aria-label="Flask model pressure">
          {session.ammoniaPressure()?.toFixed(1) ?? '—'}
        </output>{' '}
        kPa; outside pressure 101.3 kPa.
      </p>
      <p>
        Flask ammonia:{' '}
        <output aria-label="Flask ammonia fraction">
          {(moles ? (100 * nh3) / 17.031 / moles : 0).toFixed(1)}
        </output>
        % by gas amount. Water in flask:{' '}
        <output aria-label="Fountain water volume">
          {readVolumeMl(session.core.chemistry, b, a.collectorId).toFixed(1)}
        </output>{' '}
        mL.
      </p>
      <p className="text-xs text-white/80">
        Colorless gas displaces air through the hood outlet. CaO removes water vapour; it has finite
        capacity. Stop heating and isolate the generator before connecting water. Dissolution lowers
        gas pressure; outside air pressure pushes water up. Residual air limits filling. The 3D
        apparatus, rate, mixing, solubility and flow are teaching approximations, not a practical
        apparatus plan.
      </p>
    </section>
  )
}
