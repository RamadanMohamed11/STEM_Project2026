import type { BenchAdapterSession } from '../state/benchAdapterSession'
import { calorimetryLearningResults, titrationLearningResult } from '../lib/benchLearningResults'

export function BenchLearningResults({ session }: { session: BenchAdapterSession }) {
  const titration = titrationLearningResult(session),
    trials = calorimetryLearningResults(session)
  return (
    <>
      {titration && (
        <section className="space-y-3" aria-label="Titration calculation">
          <h2 className="text-xl font-semibold">Your Titration Calculation</h2>
          <p>
            Delivered volume = final − initial = {titration.finalMl.toFixed(2)} −{' '}
            {titration.initialMl.toFixed(2)} = {titration.deliveredMl.toFixed(2)} mL.
          </p>
          <p>
            Estimated acid concentration = 0.100 × delivered volume / 20.0 ={' '}
            {titration.estimatedAcidM.toFixed(3)} mol/L.
          </p>
          <p>
            These estimates use your burette readings. Equivalence means equal moles. The
            phenolphthalein endpoint uses a small excess of base and has reading uncertainty.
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
