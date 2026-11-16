import { buildBenchDefinition } from '../lib/benchLiquids.ts'
import type { BenchAdapterDefinition } from '../lib/benchAdapter.ts'

/** Development-only plumbing check, not the completed LAB-02 measurement lesson. */
const ids = ['beaker-1000', 'beaker-100']
const chemistry = buildBenchDefinition(ids)
const atTarget = [
  { kind: 'volume' as const, containerId: ids[1], operator: 'gte' as const, value: 39.95 },
  { kind: 'volume' as const, containerId: ids[1], operator: 'lte' as const, value: 40.05 },
]
export const benchAdapterFixture: BenchAdapterDefinition = {
  kind: 'bench',
  core: {
    schemaVersion: 1,
    id: 'dev-volume-adapter',
    experimentId: 'exp-volume-002',
    version: '0.0.1',
    title: 'Volume Adapter Check',
    chemistry: {
      ...chemistry,
      substances: chemistry.substances.filter((s) => s.id === 'water'),
      processes: [],
      containers: chemistry.containers.map((c) => ({
        ...c,
        initialContents: c.id === ids[0] ? [{ substanceId: 'water', amount: 80 }] : [],
      })),
    },
    allowedEquipment: ids,
    allowedSubstances: ['water'],
    hazards: [],
    guidedSteps: [
      {
        id: 'transfer-water',
        title: 'Transfer Water',
        instruction: 'Pour 40 mL into the small beaker.',
        expectedAction: { kind: 'transfer', from: ids[0], to: ids[1], substanceId: 'water' },
        completeWhen: atTarget,
      },
      {
        id: 'observe-water',
        title: 'Observe the Result',
        instruction: 'Check the water volume in the small beaker.',
        expectedAction: { kind: 'observe' },
        completeWhen: atTarget,
      },
    ],
    successCriteria: atTarget,
  },
  initialLayout: {
    placedIds: ids,
    positions: { [ids[0]]: { x: -0.7, z: 0 }, [ids[1]]: { x: 0.5, z: 0 } },
    rotations: { [ids[0]]: 0, [ids[1]]: 0 },
    relationships: {},
  },
}
