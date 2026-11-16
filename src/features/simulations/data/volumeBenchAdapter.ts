import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'
import type { BenchAdapterDefinition } from '../lib/benchAdapter.ts'

const cylinder = 'graduated-cylinder~2'
const stock = 'beaker~2'
const receiver = 'beaker-100'
const range = (containerId: string) => [
  { kind: 'volume' as const, containerId, operator: 'gte' as const, value: 35 },
  { kind: 'volume' as const, containerId, operator: 'lte' as const, value: 45 },
]

/** LAB-02: the same bench and cylinder model, with a student-entered meniscus reading. */
export const volumeBenchAdapter: BenchAdapterDefinition = {
  kind: 'bench',
  initialPourMl: 42.6,
  core: {
    schemaVersion: 1,
    id: 'volume-reading',
    experimentId: 'exp-volume-002',
    version: '1.0.0',
    title: 'Measuring Liquid Volume',
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 22,
      coolingPerSecond: 0.04,
      substances: BENCH_SUBSTANCES.filter((s) => s.id === 'water'),
      processes: [],
      reactions: [],
      containers: [
        {
          id: 'stock',
          equipmentId: stock,
          label: 'Water Stock',
          capacity: { value: 250, unit: 'mL' },
          accepts: ['liquid'],
          open: true,
          initialContents: [{ substanceId: 'water', amount: 180 }],
        },
        {
          id: 'cylinder',
          equipmentId: cylinder,
          label: '100 mL Cylinder',
          capacity: { value: 100, unit: 'mL' },
          accepts: ['liquid'],
          open: true,
        },
        {
          id: 'receiver',
          equipmentId: receiver,
          label: 'Receiving Beaker',
          capacity: { value: 100, unit: 'mL' },
          accepts: ['liquid'],
          open: true,
        },
      ],
    },
    allowedEquipment: [stock, cylinder, receiver],
    allowedSubstances: ['water'],
    hazards: [],
    guidedSteps: [
      {
        id: 'fill-cylinder',
        title: 'Fill the Cylinder',
        instruction:
          'Pour between 35 and 45 mL of water from Water Stock into the 100 mL Cylinder.',
        expectedAction: { kind: 'transfer', from: 'stock', to: 'cylinder', substanceId: 'water' },
        completeWhen: range('cylinder'),
      },
      {
        id: 'read-meniscus',
        title: 'Read the Meniscus',
        instruction:
          'Use the enlarged scale. Choose eye level, read the bottom of the curve, and record your estimate to the nearest 1 mL.',
        expectedAction: { kind: 'observe' },
        completeWhen: range('cylinder'),
      },
      {
        id: 'empty-cylinder',
        title: 'Transfer Your Water',
        instruction:
          'Pour all the water from the cylinder into the Receiving Beaker. Your earlier reading stays in the data log.',
        expectedAction: {
          kind: 'transfer',
          from: 'cylinder',
          to: 'receiver',
          substanceId: 'water',
        },
        completeWhen: [
          ...range('receiver'),
          { kind: 'volume', containerId: 'cylinder', operator: 'lte', value: 0.1 },
        ],
      },
    ],
    successCriteria: [
      ...range('receiver'),
      { kind: 'volume', containerId: 'cylinder', operator: 'lte', value: 0.1 },
    ],
  },
  activities: {
    'read-meniscus': {
      kind: 'volume',
      containerId: cylinder,
      graduationMl: 2,
      incrementMl: 1,
      toleranceMl: 1,
    },
  },
  initialLayout: {
    placedIds: [stock, cylinder, receiver],
    positions: {
      [stock]: { x: -1.3, z: 0 },
      [cylinder]: { x: 0, z: 0 },
      [receiver]: { x: 1.25, z: 0 },
    },
    rotations: { [stock]: 0, [cylinder]: 0, [receiver]: 0 },
    relationships: {},
  },
}
