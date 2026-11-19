import { getSubstance, withContents } from './state.ts'
import { idealGasVolumeMl } from './gasApparatus.ts'
import type { ChemistryDefinition, LabState, LabEvent } from './types.ts'

/** Gas quantities stay in the same core containers as every other material. */
export function readGasVolumeMl(d: ChemistryDefinition, s: LabState, id: string) {
  const meter = d.containers.find((c) => c.id === id)?.gasMeter
  if (!meter || !s.containers[id]) return 0
  return Object.entries(s.containers[id].contents).reduce((n, [id, g]) => {
    const sub = getSubstance(d, id)
    return (
      n +
      (sub?.state === 'gas' && sub.molarMassGPerMol
        ? idealGasVolumeMl(g, sub.molarMassGPerMol, meter.temperatureC, meter.pressureKpa)
        : 0)
    )
  }, 0)
}
export function collectOutletGas(
  d: ChemistryDefinition,
  state: LabState,
  connected: readonly string[],
  events: LabEvent[],
  passThrough = false,
) {
  let s = state
  for (const outlet of d.gasOutlets ?? []) {
    const target = d.containers.find((c) => c.id === outlet.to),
      meter = target?.gasMeter
    if (
      !connected.includes(outlet.id) ||
      Boolean(outlet.passThroughSpecies) !== passThrough ||
      !s.containers[outlet.from] ||
      !s.containers[outlet.to]
    )
      continue
    for (const [id, g] of Object.entries(s.containers[outlet.from].contents)) {
      const sub = getSubstance(d, id)
      if (sub?.state !== 'gas' || !sub.molarMassGPerMol) continue
      let moved = 0
      if (outlet.passThroughSpecies?.includes(id)) moved = g
      else if (target && meter && !passThrough) {
        const room = Math.max(0, target.capacity.value - readGasVolumeMl(d, s, outlet.to))
        moved = Math.min(
          g,
          room / idealGasVolumeMl(1, sub.molarMassGPerMol, meter.temperatureC, meter.pressureKpa),
        )
      }
      if (moved <= 0) continue
      s = withContents(s, outlet.from, { [id]: -moved })
      s = withContents(s, outlet.to, { [id]: moved })
      events.push({
        type: 'transferred',
        from: outlet.from,
        to: outlet.to,
        substanceId: id,
        amount: moved,
        unit: 'g',
      })
    }
  }
  return s
}
export const mapGasOutlets = (
  outlets: NonNullable<ChemistryDefinition['gasOutlets']>,
  map: (id: string) => string,
) => outlets.map((o) => ({ ...o, from: map(o.from), to: map(o.to) }))
