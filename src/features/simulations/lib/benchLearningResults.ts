import type { BenchAdapterSession } from '../state/benchAdapterSession.ts'
import { createInitialLabState, readMassG } from '../engine/core/index.ts'

export function neutralizationLearningResult(session: BenchAdapterSession) {
  const c = session.adapter.neutralization
  if (!c || !session.status().completed) return null
  const acid = session.stepReading(c.baselineStepId),
    base = session.stepReading(c.baseBaselineStepId),
    final = session.stepReading(c.finalStepId)
  const thermal = session.core.chemistry.containers.find((v) => v.id === c.cupId)?.thermal
  const current = session.readings().find((v) => v.id === c.cupId)
  if (!acid || !base || !final || !thermal || !current) return null
  const initial = createInitialLabState(session.core.chemistry),
    acidCapacity =
      readMassG(session.core.chemistry, initial, c.acidId) * thermal.specificHeatJPerG +
      thermal.cupHeatCapacityJPerK,
    baseCapacity = readMassG(session.core.chemistry, initial, c.baseId) * thermal.specificHeatJPerG
  const initialC =
    (acidCapacity * acid.value + baseCapacity * base.value) / (acidCapacity + baseCapacity)
  const deltaT = final.value - initialC,
    heatJ = (current.massG * thermal.specificHeatJPerG + thermal.cupHeatCapacityJPerK) * deltaT,
    moles = session.substanceAmount(c.cupId, c.productId) / c.molarMass
  return moles > 0
    ? {
        initialC,
        finalC: final.value,
        deltaT,
        heatJ,
        moles,
        solutionMassG: current.massG,
        molarHeatKj: -heatJ / 1000 / moles,
      }
    : null
}

/** Derived educational calculations from evidence-linked readings and the one live engine. */
export function titrationLearningResult(session: BenchAdapterSession) {
  const config = session.adapter.titration
  if (!config || !session.status().completed) return null
  const initial = session.stepReading('read-initial'),
    final = session.stepReading('read-final')
  if (!initial || !final) return null
  const deliveredMl = final.value - initial.value
  return {
    initialMl: initial.value,
    finalMl: final.value,
    deliveredMl,
    estimatedAcidM: config.carbonateStandardM
      ? (2 * config.carbonateStandardM * config.aliquotMl) / deliveredMl
      : (config.titrantM * deliveredMl) / config.aliquotMl,
  }
}

export function calorimetryLearningResults(session: BenchAdapterSession) {
  if (!session.adapter.calorimetry || !session.status().completed) return []
  return session.adapter.calorimetry.trials.flatMap((trial) => {
    const initial = session.stepReading(trial.baselineStepId),
      final = session.stepReading(trial.finalStepId)
    const reading = session.readings().find((r) => r.id === trial.cupId)
    const container = session.core.chemistry.containers.find((c) => c.id === trial.cupId)
    if (!initial || !final || !reading || !container?.thermal) return []
    const deltaT = final.value - initial.value
    const heatJ =
      (reading.massG * container.thermal.specificHeatJPerG +
        container.thermal.cupHeatCapacityJPerK) *
      deltaT
    const dissolvedG = session.substanceAmount(trial.cupId, trial.dissolvedId)
    const moles = dissolvedG / trial.molarMass
    if (moles <= 0) return []
    return [
      {
        label: trial.label,
        initialC: initial.value,
        finalC: final.value,
        solutionMassG: reading.massG,
        deltaT,
        heatJ,
        molarHeatKj: -heatJ / 1000 / moles,
      },
    ]
  })
}
