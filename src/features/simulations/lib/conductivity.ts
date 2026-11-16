import {
  readPh,
  readVolumeMl,
  type ChemistryDefinition,
  type LabState,
} from '../engine/core/index.ts'

export interface ConductivityCircuit {
  connected: boolean
  powered: boolean
  targetId: string
  immersed: boolean
  clean: boolean
}
export const freshCircuit = (): ConductivityCircuit => ({
  connected: false,
  powered: false,
  targetId: '',
  immersed: false,
  clean: true,
})
/** Dilute 25 °C limiting-ion approximation; mS/cm, not a calibration curve. */
export function solutionConductivity(def: ChemistryDefinition, lab: LabState, id: string) {
  const volumeL = readVolumeMl(def, lab, id) / 1000,
    contents = lab.containers[id]?.contents
  if (!contents || volumeL <= 0) return null
  const h = 10 ** -(readPh(def, lab, id) ?? 7),
    oh = 1e-14 / h
  let kappa = h * 349.8 + oh * 198
  for (const [key, grams] of Object.entries(contents)) {
    const substance = def.substances.find((s) => s.id === key)
    if (!substance?.conductivity || !substance.molarMassGPerMol) continue
    const c = grams / substance.molarMassGPerMol / volumeL,
      k = substance.acidBase?.dissociationConstant
    kappa += (k ? (c * k) / (k + h) : c) * substance.conductivity.molarContribution
  }
  return kappa
}
