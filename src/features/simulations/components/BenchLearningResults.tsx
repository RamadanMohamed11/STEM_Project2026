import { idealGasVolumeMl } from '../engine/core/gasApparatus'
import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { useBenchLiquidsStore } from '../state/useBenchLiquidsStore'
import {
  calorimetryLearningResults,
  titrationLearningResult,
  neutralizationLearningResult,
} from '../lib/benchLearningResults'

export function BenchLearningResults({ session }: { session: BenchAdapterSession }) {
  const titration = titrationLearningResult(session),
    trials = calorimetryLearningResults(session)
  const neutral = neutralizationLearningResult(session)
  const kinetics = session.kineticsResult()
  const normal = session.stepReading('positive')
  const reversed = session.stepReading('negative')
  const deposit = session.stepReading('deposit')
  const rightDeposit = session.stepReading('right-deposit')
  const leftDeposit = session.stepReading('left-deposit')
  const equilibriumReadings = session.adapter.equilibrium
    ? ['initial', 'added-iron', 'diluted'].map((id) => session.stepReading('read-' + id))
    : []
  const initialEster = session.adapter.esterification && session.stepReading('read-mix')
  const dilutedEster = session.adapter.esterification && session.stepReading('read-add-water')
  const ammonia = session.adapter.ammonia,
    lab = useBenchLiquidsStore((s) => s.lab)
  const gas = session.adapter.sodium
    ? idealGasVolumeMl(
        (session.substanceAmount(session.adapter.sodium.vesselId, 'sodium-hydroxide-aq') /
          39.997 /
          2) *
          2.016,
        2.016,
      )
    : null
  return (
    <>
      {initialEster && dilutedEster && (
        <section className="space-y-2">
          <h2 className="text-xl font-semibold">Ethyl Acetate Before and After Adding Water</h2>
          <p>
            Before: {initialEster.value.toFixed(1)} mmol. After: {dilutedEster.value.toFixed(1)}{' '}
            mmol.
          </p>
          <p>
            Adding water shifted the model toward ethanol and ethanoic acid. Some ester remained in
            the mixture.
          </p>
          <p>
            These amounts are model estimates for a single mixed liquid. The lab does not separate
            or weigh pure ester.
          </p>
        </section>
      )}
      {session.adapter.organicAssay &&
        session.stepReading('record-water') &&
        session.stepReading('record-carbon') && (
          <section className="space-y-2">
            <h2 className="text-xl font-semibold">Your Evidence for Carbon and Hydrogen</h2>
            <p>
              The dry copper sulfate developed a blue hydrated region. That shows water reached the
              dry test. The limewater turned cloudy because calcium carbonate formed.
            </p>
            <p>
              With the known dry sucrose sample and separate tests, these observations support the
              presence of hydrogen and carbon in this sample.
            </p>
            <p>
              Moisture or carbon dioxide from other sources can affect these tests. The observations
              do not identify an unknown substance or show that all organic compounds contain
              hydrogen.
            </p>
          </section>
        )}
      {session.adapter.electrochemical && leftDeposit && rightDeposit && (
        <section className="space-y-2">
          <h2 className="text-xl font-semibold">Your Electrolysis Observations</h2>
          <p>
            Right cathode: {rightDeposit.value.toFixed(2)} mg of copper. Left cathode after
            swapping: {leftDeposit.value.toFixed(2)} mg of copper.
          </p>
          <p>
            Cu²⁺(aq) + 2e⁻ → Cu(s) at the negative electrode. 2Cl⁻(aq) → Cl₂(g) + 2e⁻ at the
            positive electrode.
          </p>
          <p>
            Copper builds up on whichever electrode is negative. The model accounts for chlorine in
            its virtual extraction record. Actual products depend on electrode material and solution
            conditions.
          </p>
        </section>
      )}
      {session.adapter.electrochemical && normal && reversed && deposit && (
        <section className="space-y-2">
          <h2 className="text-xl font-semibold">Your Daniell Cell Readings</h2>
          <p>
            Red lead on copper: {normal.value.toFixed(3)} V. Red lead on zinc:{' '}
            {reversed.value.toFixed(3)} V.
          </p>
          <p>
            The model meter showed no stable reading with the bridge lifted. With the load
            connected, the model deposited {deposit.value.toFixed(2)} mg of copper.
          </p>
          <p>
            Zinc lost electrons and copper ions gained them. Nitrate ions moved toward zinc and
            potassium ions toward copper. Swapping meter leads changed the sign of the reading.
          </p>
        </section>
      )}
      {equilibriumReadings.length === 3 && equilibriumReadings.every((r) => r) && (
        <section className="space-y-2">
          <h2 className="text-xl font-semibold">Your Equilibrium Comparison</h2>
          <p>
            Initial: {equilibriumReadings[0]!.value.toFixed(3)} mmol/L. After more iron:{' '}
            {equilibriumReadings[1]!.value.toFixed(3)} mmol/L. After dilution:{' '}
            {equilibriumReadings[2]!.value.toFixed(3)} mmol/L.
          </p>
          <p>
            Adding iron(III) formed more red complex. Dilution lowered its concentration and some of
            it dissociated. At equilibrium the forward and reverse rates are equal. These values
            come from the model.
          </p>
        </section>
      )}
      {kinetics && (
        <section className="space-y-2" aria-label="Catalyst rate comparison">
          <h2 className="text-xl font-semibold">Your Oxygen Collection Rates</h2>
          <p>Captured interval: {kinetics.seconds.toFixed(1)} active model seconds.</p>
          <p>
            Control: {kinetics.controlDelta.toFixed(1)} mL more gas; average{' '}
            {kinetics.controlRate.toFixed(3)} mL/s. With catalyst:{' '}
            {kinetics.catalysedDelta.toFixed(1)} mL more gas; average{' '}
            {kinetics.catalysedRate.toFixed(3)} mL/s.
          </p>
          <p>
            Average collected gas rate = volume change / captured time interval. The catalyst
            remains in the flask and changes the rate, not the theoretical oxygen yield. These are
            model estimates from your recorded syringe readings, not measured rate constants or
            catalyst-recovery evidence.
          </p>
        </section>
      )}
      {ammonia && (
        <section className="space-y-2" aria-label="Ammonia fountain results">
          <h2 className="text-xl font-semibold">Ammonia Fountain Results</h2>
          <p>
            Current flask pressure: {session.ammoniaPressure()?.toFixed(1)} kPa. Dissolved ammonia:{' '}
            {(lab.containers[ammonia.collectorId]?.contents['ammonia-aq'] ?? 0).toFixed(3)} g.
          </p>
          <p>
            2NH₄Cl(s) + Ca(OH)₂(s) → CaCl₂(s) + 2NH₃(g) + 2H₂O(g). CaO(s) + H₂O(g) → Ca(OH)₂(s).
          </p>
          <p>
            NH₃(aq) + H₂O(l) ⇌ NH₄⁺(aq) + OH⁻(aq). Dissolution lowers pressure and makes the
            solution alkaline. Outside pressure pushes water up; residual air prevents complete
            filling. Gas and water quantities come from the shared model; timing and pressure-flow
            response are illustrative.
          </p>
        </section>
      )}
      {gas !== null && (
        <section className="space-y-2" aria-label="Sodium reaction results">
          <h2 className="text-xl font-semibold">Sodium Reaction Results</h2>
          <p>
            The consumed metal formed dissolved sodium hydroxide and released hydrogen. Ideal gas
            amount: {gas.toFixed(1)} mL at 25 °C and 1 atm, inferred from the actual product amount,
            not a collected reading.
          </p>
          <p>
            2Na(s) + 2H₂O(l) → 2NaOH(aq) + H₂(g). The small bulk temperature rise and pink indicator
            support an exothermic reaction and an alkaline solution. Real metal handling and waste
            remain teacher-only.
          </p>
        </section>
      )}
      {neutral && (
        <section className="space-y-2" aria-label="Neutralization heat calculation">
          <h2 className="text-xl font-semibold">Your Heat of Neutralization Estimate</h2>
          <p>
            Starting temperature: {neutral.initialC.toFixed(1)} °C. Recorded final temperature:{' '}
            {neutral.finalC.toFixed(1)} °C. Change: {neutral.deltaT.toFixed(1)} °C.
          </p>
          <p>
            Actual model solution mass: {neutral.solutionMassG.toFixed(2)} g. Heat gained by
            solution and cup: about {Math.round(neutral.heatJ / 10) * 10} J.
          </p>
          <p>
            Water formed by neutralization: {neutral.moles.toFixed(4)} mol. Estimated molar heat:
            about {Number(neutral.molarHeatKj.toPrecision(3))} kJ/mol.
          </p>
          <p>
            q = (solution mass × 4.18 + 10) × temperature change. Starting temperature includes both
            recorded stock temperatures and the cup heat capacity. Heat loss, sensor rounding and
            dilution assumptions affect the estimate. About −57 kJ/mol is a dilute strong-acid/base
            reference, not a guaranteed result.
          </p>
        </section>
      )}
      {titration && (
        <section className="space-y-3" aria-label="Titration calculation">
          <h2 className="text-xl font-semibold">Your Titration Calculation</h2>
          <p>
            Delivered volume = final − initial = {titration.finalMl.toFixed(2)} −{' '}
            {titration.initialMl.toFixed(2)} = {titration.deliveredMl.toFixed(2)} mL.
          </p>
          <p>
            Estimated acid concentration ={' '}
            {session.adapter.titration?.carbonateStandardM
              ? '2 × 0.0500 × 25.00 / delivered volume'
              : '0.100 × delivered volume / 20.0'}{' '}
            = {titration.estimatedAcidM.toFixed(3)} mol/L.
          </p>
          <p>
            {session.adapter.titration?.carbonateStandardM
              ? 'This single-trial estimate uses your actual burette readings and the 2:1 HCl/carbonate ratio. The orange endpoint is near the second equivalence point, not pH 7. Dissolved CO₂, illustrative gas loss and reading uncertainty affect the estimate. No concordant repeat trials, drying, standard preparation or boiling were performed.'
              : 'These estimates use your burette readings. Equivalence means equal moles. The phenolphthalein endpoint uses a small excess of base and has reading uncertainty.'}
          </p>
        </section>
      )}
      {trials.length > 0 && (
        <section className="space-y-4" aria-label="Heat of solution calculations">
          <h2 className="text-xl font-semibold">Heat of Solution Estimates</h2>
          {trials.map((t) => (
            <div key={t.label} className="space-y-1 border-b border-line pb-3">
              <h3 className="font-semibold">
                {t.label}:{' '}
                {t.deltaT === 0
                  ? 'No Measurable Temperature Change'
                  : t.deltaT > 0
                    ? 'Exothermic'
                    : 'Endothermic'}
              </h3>
              <p>
                Recorded temperature: {t.initialC.toFixed(1)} → {t.finalC.toFixed(1)} °C. Change:{' '}
                {t.deltaT.toFixed(1)} °C.
              </p>
              <p>
                Solution mass: {t.solutionMassG.toFixed(1)} g. Heat absorbed by solution and cup:
                about {Math.round(t.heatJ / 10) * 10} J.
              </p>
              <p>
                Estimated molar heat of solution: about {Number(t.molarHeatKj.toPrecision(2))}{' '}
                kJ/mol.
              </p>
            </div>
          ))}
          <p>
            q = (solution mass × 4.18 + cup heat capacity) × temperature change. The cup heat
            capacity is 10 J/°C. Heat of dissolution has the opposite sign. Heat exchange, sensor
            rounding and reading time affect these model estimates.
          </p>
        </section>
      )}
    </>
  )
}
