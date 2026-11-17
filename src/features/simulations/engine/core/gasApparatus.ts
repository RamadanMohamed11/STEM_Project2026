/** Finite, ideal-gas teaching apparatus. All matter remains in the shared LabState. */
import { amountOf, getSubstance, readVolumeMl, withContents } from './state.ts'
import type { ChemistryDefinition, LabState, LabEvent } from './types.ts'

export const ATM_KPA = 101.325,
  GAS_R = 8.314462618
export const idealGasVolumeMl = (
  grams: number,
  molarMass: number,
  temperatureC = 25,
  pressureKpa = ATM_KPA,
) => (((grams / molarMass) * GAS_R * (temperatureC + 273.15)) / pressureKpa) * 1000
export interface GasApparatusDefinition {
  generatorId: string
  dryerId: string
  collectorId: string
  reservoirId: string
  ammoniaId: string
  dissolvedId: string
  vapourId: string
  airId: string
  dryingSolidId: string
  hydratedSolidId: string
  /** Linear solubility approximation per mL water at 1 atm NH3. Not a calibrated Henry constant. */
  solubilityGPerMl: number
  dissolutionGPerSecond: number
  liftM: number
  flowMlPerSecondRootKpa: number
}
export interface GasApparatusState {
  phase: 'disconnected' | 'collecting' | 'isolated' | 'fountain'
  triggered: boolean
  extracting: boolean
}
export const freshGasApparatus = (): GasApparatusState => ({
  phase: 'disconnected',
  triggered: false,
  extracting: false,
})
export function mapGasApparatus(
  a: GasApparatusDefinition,
  map: (id: string) => string,
): GasApparatusDefinition {
  return {
    ...a,
    generatorId: map(a.generatorId),
    dryerId: map(a.dryerId),
    collectorId: map(a.collectorId),
    reservoirId: map(a.reservoirId),
  }
}
export function gasPressureKpa(d: ChemistryDefinition, s: LabState, id: string) {
  const c = d.containers.find((c) => c.id === id),
    v = s.containers[id]
  if (!c || !v || c.capacity.unit !== 'mL') return null
  const gasMoles = Object.entries(v.contents).reduce((n, [id, g]) => {
    const sub = getSubstance(d, id)
    return n + (sub?.state === 'gas' && sub.molarMassGPerMol ? g / sub.molarMassGPerMol : 0)
  }, 0)
  return (
    (gasMoles * GAS_R * (v.temperatureC + 273.15)) /
    Math.max(0.0005, (c.capacity.value - readVolumeMl(d, s, id)) / 1000)
  )
}
function vent(s: LabState, id: string, g: number) {
  return { ...s, releasedGasG: { ...s.releasedGasG, [id]: (s.releasedGasG?.[id] ?? 0) + g } }
}
export function stepGasApparatus(
  d: ChemistryDefinition,
  state: LabState,
  dt: number,
  events: LabEvent[],
): LabState {
  const a = d.gasApparatus,
    control = state.gasApparatus
  if (!a || !control || dt <= 0) return state
  if (![a.generatorId, a.dryerId, a.collectorId, a.reservoirId].every((id) => state.containers[id]))
    return state
  let s = state
  const gases = d.substances.filter((x) => x.state === 'gas')
  // The generator always has a safe hood outlet, even after isolating the collection flask.
  for (const source of [a.generatorId, a.dryerId])
    for (const gas of gases) {
      const g = amountOf(s, source, gas.id)
      if (g <= 0) continue
      s = withContents(s, source, { [gas.id]: -g })
      if (control.phase === 'collecting' && source === a.generatorId)
        s = withContents(s, a.dryerId, { [gas.id]: g })
      else if (control.phase !== 'collecting') {
        s = vent(s, gas.id, g)
        events.push({ type: 'gas-released', containerId: source, substanceId: gas.id, amount: g })
      } else s = withContents(s, a.dryerId, { [gas.id]: g })
    }
  if (control.phase === 'collecting') {
    // CaO(s) + H2O(g) -> Ca(OH)2(s), with finite drying capacity and conserved mass.
    const water = amountOf(s, a.dryerId, a.vapourId),
      cao = amountOf(s, a.dryerId, a.dryingSolidId)
    const w = Math.min(water, (cao * 18.015) / 56.077)
    if (w > 0)
      s = withContents(s, a.dryerId, {
        [a.vapourId]: -w,
        [a.dryingSolidId]: (-w * 56.077) / 18.015,
        [a.hydratedSolidId]: (w * 74.092) / 18.015,
      })
    // Vented, well-mixed displacement at ambient pressure. Residual air is retained explicitly.
    const incoming = gases.map((g) => ({
      id: g.id,
      m: g.molarMassGPerMol!,
      g: amountOf(s, a.dryerId, g.id),
    }))
    const mol = incoming.reduce((n, g) => n + g.g / g.m, 0)
    if (mol > 0) {
      const c = d.containers.find((c) => c.id === a.collectorId)!,
        t = s.containers[a.collectorId].temperatureC + 273.15
      const capacity =
          (ATM_KPA * (c.capacity.value - readVolumeMl(d, s, a.collectorId))) / 1000 / (GAS_R * t),
        retain = Math.exp(-mol / Math.max(1e-9, capacity))
      for (const g of incoming) {
        const old = amountOf(s, a.collectorId, g.id),
          next = old * retain + (g.g / g.m / mol) * capacity * (1 - retain) * g.m
        s = withContents(s, a.dryerId, { [g.id]: -g.g })
        s = withContents(s, a.collectorId, { [g.id]: next - old })
        const lost = Math.max(0, old + g.g - next)
        if (lost > 0) {
          s = vent(s, g.id, lost)
          events.push({
            type: 'gas-released',
            containerId: a.collectorId,
            substanceId: g.id,
            amount: lost,
          })
        }
      }
    }
  }
  if (control.phase === 'fountain' && control.triggered) {
    const gas = amountOf(s, a.collectorId, a.ammoniaId),
      aq = amountOf(s, a.collectorId, a.dissolvedId),
      water = amountOf(s, a.collectorId, 'water')
    const c = d.containers.find((c) => c.id === a.collectorId)!,
      t = s.containers[a.collectorId].temperatureC + 273.15
    const headL = Math.max(0.0005, (c.capacity.value - readVolumeMl(d, s, a.collectorId)) / 1000)
    const ratio = (a.solubilityGPerMl * water * GAS_R * t) / (ATM_KPA * 17.031 * headL)
    const target = ((gas + aq) * ratio) / (1 + ratio),
      delta = Math.max(
        -aq,
        Math.min(
          gas,
          Math.max(
            -a.dissolutionGPerSecond * dt,
            Math.min(a.dissolutionGPerSecond * dt, target - aq),
          ),
        ),
      )
    if (Math.abs(delta) > 1e-9)
      s = withContents(s, a.collectorId, { [a.ammoniaId]: -delta, [a.dissolvedId]: delta })
    const pressure = gasPressureKpa(d, s, a.collectorId)!,
      head = Math.max(0, ATM_KPA - pressure - 9.80665 * a.liftM)
    const available = readVolumeMl(d, s, a.reservoirId),
      room = Math.max(0, c.capacity.value - 0.5 - readVolumeMl(d, s, a.collectorId))
    const inflow = Math.min(available, room, a.flowMlPerSecondRootKpa * Math.sqrt(head) * dt)
    if (inflow > 0 && available > 0) {
      for (const [id, n] of Object.entries(s.containers[a.reservoirId].contents)) {
        const substance = getSubstance(d, id)
        if (substance?.state === 'gas' || substance?.state === 'solid') continue
        const moved = (n * inflow) / available
        s = withContents(s, a.reservoirId, { [id]: -moved })
        s = withContents(s, a.collectorId, { [id]: moved })
      }
    }
  }
  return s
}
