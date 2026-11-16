import type { ChemistryDefinition, LabState, PartitionProcess } from './types.ts'

export function phaseVolumes(def: ChemistryDefinition, lab: LabState, id: string) {
  let aqueousMl = 0,
    organicMl = 0
  for (const [key, n] of Object.entries(lab.containers[id]?.contents ?? {})) {
    const s = def.substances.find((s) => s.id === key)
    if (s?.state === 'liquid') {
      if (s.phase === 'organic') organicMl += n
      else aqueousMl += n
    }
  }
  return { aqueousMl, organicMl }
}
export function partitionTarget(
  def: ChemistryDefinition,
  lab: LabState,
  id: string,
  p: PartitionProcess,
) {
  const v = phaseVolumes(def, lab, id),
    contents = lab.containers[id]?.contents ?? {}
  const total = (contents[p.aqueousId] ?? 0) + (contents[p.organicId] ?? 0)
  return {
    total,
    organicG:
      v.aqueousMl > 0 && v.organicMl > 0
        ? (total * p.distributionRatio * v.organicMl) /
          (v.aqueousMl + p.distributionRatio * v.organicMl)
        : 0,
    ...v,
  }
}
