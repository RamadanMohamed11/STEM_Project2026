import { amountOf, readVolumeMl, withContents } from './state.ts'
import type { ChemistryDefinition, LabState } from './types.ts'

export interface DaniellCellDefinition {
  kind: 'daniell'
  zincId: string
  copperId: string
  bridgeId: string
}

export const zincMolarMass = 65.38
export const copperMolarMass = 63.546
const potassiumMolarMass = 39.098
const nitrateMolarMass = 62.004
const faradayCPerMol = 96485
const loadResistanceOhm = 10
const internalResistanceOhm = 5

export function mapElectrochemicalCell(cell: DaniellCellDefinition, id: (id: string) => string) {
  return {
    ...cell,
    zincId: id(cell.zincId),
    copperId: id(cell.copperId),
    bridgeId: id(cell.bridgeId),
  }
}

export function daniellPotential(
  definition: ChemistryDefinition,
  lab: LabState,
  cell: DaniellCellDefinition,
) {
  const concentration = (id: string, ion: string, molarMass: number) =>
    amountOf(lab, id, ion) / molarMass / (readVolumeMl(definition, lab, id) / 1000)
  const zinc = concentration(cell.zincId, 'zinc-ion', zincMolarMass)
  const copper = concentration(cell.copperId, 'copper-ion', copperMolarMass)
  if (!Number.isFinite(zinc) || !Number.isFinite(copper) || zinc <= 0 || copper <= 0) return null
  // Rounded reference potential and Nernst coefficient at 25 °C for two electrons.
  return 1.1 - (0.05916 / 2) * Math.log10(zinc / copper)
}

export function loadedDaniellCurrent(emf: number) {
  return Math.max(0, emf) / (loadResistanceOhm + internalResistanceOhm)
}

export function stepElectrochemicalCell(
  definition: ChemistryDefinition,
  lab: LabState,
  seconds: number,
) {
  const cell = definition.electrochemicalCell
  if (!cell || !lab.containers[cell.bridgeId]) return lab
  const emf = daniellPotential(definition, lab, cell)
  if (emf === null) return lab
  const { zincId, copperId, bridgeId } = cell
  const moles = Math.min(
    (loadedDaniellCurrent(emf) * seconds) / (2 * faradayCPerMol),
    amountOf(lab, zincId, 'zinc-metal') / zincMolarMass,
    amountOf(lab, copperId, 'copper-ion') / copperMolarMass,
    amountOf(lab, bridgeId, 'potassium-ion') / (2 * potassiumMolarMass),
    amountOf(lab, bridgeId, 'nitrate-ion') / (2 * nitrateMolarMass),
  )
  if (!(moles > 0)) return lab
  const potassium = 2 * moles * potassiumMolarMass
  const nitrate = 2 * moles * nitrateMolarMass
  const zinc = moles * zincMolarMass
  const copper = moles * copperMolarMass
  const oxidised = withContents(lab, zincId, {
    'zinc-metal': -zinc,
    'zinc-ion': zinc,
    'nitrate-ion': nitrate,
  })
  const reduced = withContents(oxidised, copperId, {
    'copper-ion': -copper,
    'copper-deposit': copper,
    'potassium-ion': potassium,
  })
  return withContents(reduced, bridgeId, { 'potassium-ion': -potassium, 'nitrate-ion': -nitrate })
}
