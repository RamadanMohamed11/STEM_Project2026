import { defineBenchAdapter } from './benchDefinitionHelpers.ts'
import type { BenchAdapterDefinition } from '../lib/benchAdapter.ts'
import type { GuidedStepDefinition } from '../engine/core/index.ts'
import { amountCriterion as a, benchLayout } from './benchDefinitionHelpers.ts'
export const flameSamples = [
  {
    id: 'sodium',
    label: 'Sodium Chloride',
    stockId: 'watch-glass',
    substanceId: 'nacl-trace',
    grams: 0.001,
    colorCode: 1,
    color: '#ffd334',
    colorName: 'Yellow',
    formula: 'NaCl(s)',
    molarMass: 58.443,
  },
  {
    id: 'potassium',
    label: 'Potassium Chloride',
    stockId: 'watch-glass~2',
    substanceId: 'kcl-trace',
    grams: 0.001,
    colorCode: 2,
    color: '#c79df3',
    colorName: 'Lilac',
    formula: 'KCl(s)',
    molarMass: 74.551,
  },
  {
    id: 'calcium',
    label: 'Calcium Chloride',
    stockId: 'watch-glass~3',
    substanceId: 'cacl2-trace',
    grams: 0.001,
    colorCode: 3,
    color: '#f67b46',
    colorName: 'Orange-red',
    formula: 'CaCl₂(s)',
    molarMass: 110.984,
  },
  {
    id: 'copper',
    label: 'Copper(II) Chloride Dihydrate',
    stockId: 'watch-glass~4',
    substanceId: 'cucl2-trace',
    grams: 0.001,
    colorCode: 4,
    color: '#54e3b3',
    colorName: 'Blue-green',
    formula: 'CuCl₂·2H₂O(s)',
    molarMass: 170.482,
  },
] as const
const loop = 'platinum-wire',
  waste = 'watch-glass~5',
  burner = 'bunsen-burner'
const steps: GuidedStepDefinition[] = flameSamples.flatMap((s) => [
  {
    id: 'load-' + s.id,
    title: 'Load a Prepared Trace',
    instruction: `With the loop at rest and cool, use Load ${s.label}. The virtual trace is pre-measured; do not use this as a real preparation recipe.`,
    expectedAction: { kind: 'transfer', from: s.stockId, to: loop, substanceId: s.substanceId },
    completeWhen: [a(loop, s.substanceId, s.grams)],
  },
  {
    id: 'observe-' + s.id,
    title: 'Observe the Flame',
    instruction:
      'Light the burner and hold the loop by its insulated handle in the flame. After 3 model seconds of hot exposure, record the observed color.',
    expectedAction: { kind: 'observe' },
    completeWhen: [a(loop, s.substanceId, s.grams)],
  },
  {
    id: 'clean-' + s.id,
    title: 'Cool and Clear the Loop',
    instruction:
      'Move the loop to rest, put out the burner, and wait until the loop is below 50 °C. Move the used trace to the waste dish before the next sample.',
    expectedAction: { kind: 'transfer', from: loop, to: waste, substanceId: s.substanceId },
    completeWhen: [a(loop, s.substanceId, 0), a(waste, s.substanceId, s.grams)],
  },
])
export const flameBenchAdapter: BenchAdapterDefinition = defineBenchAdapter({
  kind: 'bench',
  flame: {
    burnerId: burner,
    loopId: loop,
    wasteId: waste,
    exposureSeconds: 3,
    samples: flameSamples,
  },
  core: {
    schemaVersion: 1,
    id: 'core-flame-tests-008',
    experimentId: 'exp-flame-tests-008',
    version: '2.0.0',
    title: 'Flame Emission Tests for Metal Cations',
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 25,
      coolingPerSecond: 2,
      substances: flameSamples.map((s) => ({
        id: s.substanceId,
        name: s.label,
        formula: s.formula,
        state: 'solid',
        color: s.id === 'copper' ? '#6fbbae' : '#ffffff',
        molarMassGPerMol: s.molarMass,
        hazards: s.id === 'copper' ? ['irritant'] : [],
      })),
      containers: [
        ...flameSamples.map((s) => ({
          id: s.stockId,
          equipmentId: s.stockId,
          label: s.label + ' Stock',
          capacity: { value: 1, unit: 'g' as const },
          accepts: ['solid' as const],
          open: true,
          initialContents: [{ substanceId: s.substanceId, amount: 0.01 }],
        })),
        {
          id: loop,
          equipmentId: loop,
          label: 'Flame-test Loop',
          capacity: { value: 0.01, unit: 'g' },
          accepts: ['solid'],
          open: true,
          maxTemperatureC: 650,
        },
        {
          id: waste,
          equipmentId: waste,
          label: 'Used Trace Waste',
          capacity: { value: 1, unit: 'g' },
          accepts: ['solid'],
          open: true,
        },
      ],
      processes: [],
      reactions: [],
    },
    allowedEquipment: [...flameSamples.map((s) => s.stockId), loop, waste, burner],
    allowedSubstances: flameSamples.map((s) => s.substanceId),
    hazards: ['hot-surface', 'irritant'],
    guidedSteps: steps,
    successCriteria: flameSamples.flatMap((s) => [
      a(loop, s.substanceId, 0),
      a(waste, s.substanceId, s.grams),
    ]),
  },
  activities: Object.fromEntries(
    flameSamples.map((s) => [
      'observe-' + s.id,
      { kind: 'flame' as const, containerId: loop, sampleId: s.id },
    ]),
  ),
  initialLayout: benchLayout({
    [burner]: { x: 0.5, z: 0.5 },
    [loop]: { x: -0.4, z: 0.65 },
    [waste]: { x: 1.8, z: 0.6 },
    ...Object.fromEntries(flameSamples.map((s, i) => [s.stockId, { x: -1.8 + i * 1.2, z: -0.7 }])),
  }),
})
