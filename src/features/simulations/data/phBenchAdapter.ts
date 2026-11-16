import type { BenchAdapterDefinition } from '../lib/benchAdapter.ts'
import type { CoreExperimentDefinition, GuidedStepDefinition } from '../engine/core/index.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'

// Prepared virtual samples, not a student preparation recipe. Ideal dilute solutions at 25 °C.
export const phSamples = [
  {
    id: 'acid',
    name: 'Acid Sample',
    stock: 'erlenmeyer-flask',
    vessel: 'beaker-100',
    solute: 'hcl-dilute',
    molarMass: 36.46,
    group: 'acidic',
  },
  {
    id: 'water',
    name: 'Water Sample',
    stock: 'erlenmeyer-flask~2',
    vessel: 'beaker-100~2',
    solute: null,
    molarMass: 0,
    group: 'neutral',
  },
  {
    id: 'base',
    name: 'Base Sample',
    stock: 'erlenmeyer-flask~3',
    vessel: 'beaker-100~3',
    solute: 'naoh-dilute',
    molarMass: 39.997,
    group: 'basic',
  },
] as const
const criteria = (id: string) => [
  { kind: 'volume' as const, containerId: id, operator: 'gte' as const, value: 4.9 },
  { kind: 'volume' as const, containerId: id, operator: 'lte' as const, value: 5.1 },
]
const steps: GuidedStepDefinition[] = phSamples.flatMap((s) => [
  {
    id: `fill-${s.id}`,
    title: `Prepare ${s.name}`,
    instruction: `Pour 5 mL from ${s.name.replace('Sample', 'Stock')} into ${s.name}. Keep the samples separate.`,
    expectedAction: {
      kind: 'transfer',
      from: `${s.id}-stock`,
      to: `${s.id}-sample`,
      substanceId: 'water',
    },
    completeWhen: criteria(`${s.id}-sample`),
  },
  {
    id: `read-${s.id}`,
    title: `Test ${s.name}`,
    instruction: `Test ${s.name} with Universal pH Paper. Match its color to the chart and record an estimated pH and group.`,
    expectedAction: { kind: 'observe' },
    completeWhen: criteria(`${s.id}-sample`),
  },
])
const core: CoreExperimentDefinition = {
  schemaVersion: 1,
  id: 'ph-indicators',
  experimentId: 'exp-ph-003',
  version: '1.0.0',
  title: 'Exploring pH Indicators',
  chemistry: {
    schemaVersion: 1,
    ambientTemperatureC: 25,
    coolingPerSecond: 0.04,
    substances: [
      ...BENCH_SUBSTANCES.filter((s) => s.id === 'water'),
      {
        id: 'hcl-dilute',
        name: 'Dissolved HCl',
        formula: 'HCl',
        state: 'aqueous',
        color: '#cde1f2',
        opacity: 0,
        molarMassGPerMol: 36.46,
        acidBase: { type: 'acid', equivalentsPerMol: 1 },
      },
      {
        id: 'naoh-dilute',
        name: 'Dissolved NaOH',
        formula: 'NaOH',
        state: 'aqueous',
        color: '#cde1f2',
        opacity: 0,
        molarMassGPerMol: 39.997,
        acidBase: { type: 'base', equivalentsPerMol: 1 },
      },
    ],
    processes: [],
    reactions: [],
    containers: phSamples.flatMap((s) => [
      {
        id: `${s.id}-stock`,
        equipmentId: s.stock,
        label: s.name.replace('Sample', 'Stock'),
        capacity: { value: 250, unit: 'mL' as const },
        accepts: ['liquid' as const, 'aqueous' as const],
        open: true,
        initialTemperatureC: 25,
        initialContents: [
          { substanceId: 'water', amount: 60 },
          ...(s.solute ? [{ substanceId: s.solute, amount: 0.001 * 0.06 * s.molarMass }] : []),
        ],
      },
      {
        id: `${s.id}-sample`,
        equipmentId: s.vessel,
        label: s.name,
        capacity: { value: 100, unit: 'mL' as const },
        accepts: ['liquid' as const, 'aqueous' as const],
        open: true,
        initialTemperatureC: 25,
      },
    ]),
  },
  allowedEquipment: phSamples.flatMap((s) => [s.stock, s.vessel]),
  allowedSubstances: ['water', 'hcl-dilute', 'naoh-dilute'],
  hazards: [],
  guidedSteps: steps,
  successCriteria: phSamples.flatMap((s) => [
    ...criteria(`${s.id}-sample`),
    {
      kind: 'ph' as const,
      containerId: `${s.id}-sample`,
      operator: 'eq' as const,
      value: s.id === 'acid' ? 3 : s.id === 'base' ? 11 : 7,
    },
  ]),
}
export const phBenchAdapter: BenchAdapterDefinition = {
  kind: 'bench',
  core,
  initialPourMl: 5,
  activities: Object.fromEntries(
    phSamples.map((s) => [
      `read-${s.id}`,
      {
        kind: 'indicator' as const,
        containerId: s.vessel,
        indicatorId: 'universal-paper' as const,
      },
    ]),
  ),
  initialLayout: {
    placedIds: phSamples.flatMap((s) => [s.stock, s.vessel]),
    positions: Object.fromEntries(
      phSamples.flatMap((s, i) => [
        [s.stock, { x: (i - 1) * 1.7, z: -0.65 }],
        [s.vessel, { x: (i - 1) * 1.5, z: 0.65 }],
      ]),
    ),
    rotations: Object.fromEntries(
      phSamples.flatMap((s) => [
        [s.stock, 0],
        [s.vessel, 0],
      ]),
    ),
    relationships: {},
  },
}
