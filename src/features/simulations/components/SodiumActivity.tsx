import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { benchControlClass as control } from '../lib/benchControlClass'
import { useBenchLiquidsStore } from '../state/useBenchLiquidsStore'
import { idealGasVolumeMl } from '../engine/core/gasApparatus'

export function SodiumControls({ session }: { session: BenchAdapterSession }) {
  const n = session.adapter.sodium!,
    lab = useBenchLiquidsStore((s) => s.lab)
  const gas = lab.releasedGasG?.['hydrogen-gas'] ?? 0
  return (
    <section className="my-3 space-y-2" aria-label="Virtual sodium demonstration">
      <h2 className="font-semibold">Shielded Teacher Demonstration</h2>
      <p>
        This virtual portion is not a safe-size recommendation. Real sodium preparation, storage and
        disposal need a trained teacher and an approved risk assessment. Never try this at home. No
        gas collection or ignition is included.
      </p>
      <div className="flex flex-wrap gap-2">
        <button className={control} onClick={() => session.operateSodium('shield')}>
          Position Safety Shield
        </button>
        <button className={control} onClick={() => session.operateSodium('indicator')}>
          Add Indicator (0.04 mL)
        </button>
        <button className={control} onClick={() => session.operateSodium('take')}>
          Pick Up with Dry Tongs
        </button>
        <button className={control} onClick={() => session.operateSodium('place')}>
          Place Sodium on Water
        </button>
      </div>
      <p role="status">
        Shield: {session.sodiumShieldReady() ? 'in position' : 'not in position'}. Sodium remaining
        in water: {(lab.containers[n.vesselId]?.contents['sodium-metal'] ?? 0).toFixed(3)} g.
      </p>
      <p>
        Hydrogen released by the model: {idealGasVolumeMl(gas, 2.016).toFixed(1)} mL at 25 °C and 1
        atm. This is a gas-amount estimate, not a collected volume.
      </p>
      <p className="text-xs text-white/80">
        The model couples finite reactants, gas release and heat. The moving piece is illustrative;
        melting and ignition are not predicted. Bulk warming is small for 0.050 g in 500 mL water.
      </p>
    </section>
  )
}
