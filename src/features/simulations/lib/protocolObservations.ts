import type { BenchAdapterDefinition } from './benchAdapter.ts'
import type { LabState } from '../engine/core/index.ts'
import { partitionTarget, phaseVolumes } from '../engine/core/phases.ts'

export const FLAME_COLORS: Readonly<Record<number, string>> = {
  0: 'No characteristic color',
  1: 'Yellow',
  2: 'Lilac',
  3: 'Orange-red',
  4: 'Blue-green',
  5: 'Mixed sample',
}
export const LAYER_COLORS: Readonly<Record<number, string>> = {
  1: 'Pale green',
  2: 'Orange',
  3: 'Violet',
}
export function phaseObservation(
  adapter: BenchAdapterDefinition,
  lab: LabState,
  id: string,
  mixing = false,
) {
  const config = adapter.displacement
  const trial = config?.trials.find((t) => t.sampleId === id)
  const core = adapter.core.chemistry
  if (!config || !trial) return null
  const content = lab.containers[id]?.contents ?? {},
    volumes = phaseVolumes(core, lab, id)
  const present = config.species.filter((s) => (content[s.organicId] ?? 0) > 1e-8)
  const species = present.length === 1 ? present[0] : null
  const aqueous = config.species.find((s) => (content[s.aqueousId] ?? 0) > 1e-8)
  const equilibrated = core.processes
    .filter((p) => p.kind === 'partition')
    .every(
      (p) =>
        Math.abs((content[p.organicId] ?? 0) - partitionTarget(core, lab, id, p).organicG) < 1e-8,
    )
  return {
    ...volumes,
    aqueousColor: core.substances.find((s) => s.id === aqueous?.aqueousId)?.color ?? '#b4cbdc',
    colorCode: species?.colorCode ?? 0,
    color: species?.color ?? '#e8eff5',
    colorName: species?.colorName ?? 'No clear single color',
    reactionOccurred: species !== null && species.aqueousId !== trial.halogenId + '-aq',
    ready: !mixing && volumes.organicMl > 0 && volumes.aqueousMl > 0 && equilibrated && !!species,
  }
}
