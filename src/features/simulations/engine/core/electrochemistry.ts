import { amountOf, readVolumeMl, withContents } from './state.ts'
import type { ChemistryDefinition, LabState } from './types.ts'

export interface DaniellCellDefinition {
  kind: 'daniell'
  zincId: string
  copperId: string
  bridgeId: string
}
export interface ChlorideCellDefinition {
  kind: 'chloride'
  vesselId: string
}
export type ElectrochemicalCellDefinition = DaniellCellDefinition | ChlorideCellDefinition
export type ElectricalDrive = 'load' | 'left-cathode' | 'right-cathode'

export const zincMolarMass = 65.38
export const copperMolarMass = 63.546
const potassiumMolarMass = 39.098
const nitrateMolarMass = 62.004
const faradayCPerMol = 96485
const loadResistanceOhm = 10
const internalResistanceOhm = 5

export function mapElectrochemicalCell(
  cell: ElectrochemicalCellDefinition,
  id: (id: string) => string,
) {
  if (cell.kind === 'chloride') return { ...cell, vesselId: id(cell.vesselId) }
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
  drive: ElectricalDrive,
) {
  const cell = definition.electrochemicalCell
  if (!cell) return lab
  if (cell.kind === 'chloride')
    return drive === 'load' ? lab : stepChlorideCell(lab, cell, seconds, drive)
  if (drive !== 'load' || !lab.containers[cell.bridgeId]) return lab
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

const chlorineAtomicMass = 35.45
export const chlorineGasId = 'chlorine-to-extraction'
const virtualMolesPerSecond = 0.000001

export function chlorideReactantMoles(lab: LabState, id: string) {
  return Math.min(
    amountOf(lab, id, 'copper-ion') / copperMolarMass,
    amountOf(lab, id, 'chloride-ion') / (2 * chlorineAtomicMass),
  )
}

function stepChlorideCell(
  lab: LabState,
  { vesselId }: ChlorideCellDefinition,
  seconds: number,
  drive: Exclude<ElectricalDrive, 'load'>,
) {
  const moles = Math.min(virtualMolesPerSecond * seconds, chlorideReactantMoles(lab, vesselId))
  if (!(moles > 0)) return lab
  const copper = moles * copperMolarMass
  const chlorine = moles * 2 * chlorineAtomicMass
  const side = drive === 'left-cathode' ? 'left' : 'right'
  const next = withContents(lab, vesselId, {
    'copper-ion': -copper,
    'chloride-ion': -chlorine,
    [`copper-deposit-${side}`]: copper,
  })
  return {
    ...next,
    releasedGasG: {
      ...next.releasedGasG,
      // This model routes all generated gas directly to virtual extraction. No collection control.
      [chlorineGasId]: (next.releasedGasG?.[chlorineGasId] ?? 0) + chlorine,
    },
  }
}
