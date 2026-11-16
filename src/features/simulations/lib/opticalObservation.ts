import { readVolumeMl, type ChemistryDefinition, type LabState } from '../engine/core/index.ts'

export type LightState = { on: boolean; targetId: string; alignment: 'through' | 'above' }
export const freshLight = (): LightState => ({ on: false, targetId: '', alignment: 'above' })

/** Simulation time/effects do not make an otherwise untouched bench conflict with Guided mode. */
export function sameBenchContents(a: LabState, b: LabState) {
  return JSON.stringify(a.containers) === JSON.stringify(b.containers)
}

/** Illustrative side-scatter contrast; not calibrated turbidity or a particle-size measurement. */
export function opticalObservation(
  definition: ChemistryDefinition,
  lab: LabState,
  id: string,
  light: LightState,
  coefficients: Readonly<Record<string, number>>,
) {
  const volume = readVolumeMl(definition, lab, id)
  const illuminated =
    light.on && light.targetId === id && light.alignment === 'through' && volume >= 10
  // Concentration and illuminated path both matter. Even clear water has nonzero scattering.
  const path = Math.min(1, Math.sqrt(volume / 50))
  const opticalDepth =
    0.015 +
    Object.entries(lab.containers[id]?.contents ?? {}).reduce(
      (sum, [substance, grams]) =>
        sum + ((coefficients[substance] ?? 0) * grams) / Math.max(1, volume),
      0,
    )
  const contrast = illuminated ? 1 - Math.exp(-path * opticalDepth) : 0
  return { illuminated, contrast, readilyVisible: contrast >= 0.12 }
}
