import type { ContainerDefinition, ContentEntry, Criterion } from '../engine/core/index.ts'
import type { BenchSnapshot } from '../state/useLabSceneStore.ts'
import type { BenchAdapterDefinition } from '../lib/benchAdapter.ts'
import { benchContainerType } from '../lib/benchLiquids.ts'
import { instanceTypeId } from '../three/sceneConfig.ts'
import { mapGasApparatus } from '../engine/core/gasApparatus.ts'
import { mapGasOutlets } from '../engine/core/gasCollection.ts'
import { mapElectrochemicalCell } from '../engine/core/electrochemistry.ts'
export const amountCriterion = (
  containerId: string,
  substanceId: string,
  value: number,
  operator: Criterion['operator'] = 'eq',
): Criterion => ({ kind: 'amount', containerId, substanceId, operator, value })
export function liquidVessel(
  id: string,
  label: string,
  initialContents: readonly ContentEntry[] = [],
  accepts: ContainerDefinition['accepts'] = ['liquid', 'aqueous'],
): ContainerDefinition {
  const shape = benchContainerType(instanceTypeId(id))
  if (!shape) throw Error('Unsupported vessel: ' + id)
  return {
    id,
    equipmentId: id,
    label,
    capacity: { value: shape.capacityMl, unit: 'mL' },
    accepts,
    open: true,
    initialTemperatureC: 25,
    initialContents,
  }
}
export function benchLayout(positions: Record<string, { x: number; z: number }>): BenchSnapshot {
  return {
    placedIds: Object.keys(positions),
    positions,
    rotations: Object.fromEntries(Object.keys(positions).map((id) => [id, 0])),
    relationships: {},
  }
}
/** Core IDs are lowercase logical IDs; physical copy IDs (~2) stay at the adapter boundary. */
export function defineBenchAdapter(adapter: BenchAdapterDefinition): BenchAdapterDefinition {
  const id = (value: string) => value.replaceAll('~', '-instance-')
  const criteria = (items: readonly Criterion[]) =>
    items.map((c) => ({ ...c, containerId: id(c.containerId) }))
  return {
    ...adapter,
    core: {
      ...adapter.core,
      chemistry: {
        ...adapter.core.chemistry,
        ...(adapter.core.chemistry.electrochemicalCell
          ? {
              electrochemicalCell: mapElectrochemicalCell(
                adapter.core.chemistry.electrochemicalCell,
                id,
              ),
            }
          : {}),
        ...(adapter.core.chemistry.gasOutlets
          ? { gasOutlets: mapGasOutlets(adapter.core.chemistry.gasOutlets, id) }
          : {}),
        reactions: adapter.core.chemistry.reactions.map((r) => ({
          ...r,
          ...(r.conditions?.containerIds
            ? { conditions: { ...r.conditions, containerIds: r.conditions.containerIds.map(id) } }
            : {}),
        })),
        ...(adapter.core.chemistry.gasApparatus
          ? { gasApparatus: mapGasApparatus(adapter.core.chemistry.gasApparatus, id) }
          : {}),
        containers: adapter.core.chemistry.containers.map((c) => ({ ...c, id: id(c.id) })),
      },
      guidedSteps: adapter.core.guidedSteps?.map((s) => ({
        ...s,
        completeWhen: criteria(s.completeWhen),
        expectedAction:
          s.expectedAction.kind === 'transfer'
            ? { ...s.expectedAction, from: id(s.expectedAction.from), to: id(s.expectedAction.to) }
            : s.expectedAction.kind === 'observe'
              ? s.expectedAction
              : { ...s.expectedAction, containerId: id(s.expectedAction.containerId) },
      })),
      successCriteria: criteria(adapter.core.successCriteria),
    },
  }
}
