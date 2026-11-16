import type { BenchAdapterDefinition, CalorimetryTrial } from '../lib/benchAdapter.ts'
import type { Criterion, GuidedStepDefinition } from '../engine/core/index.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'

export const calorimetryTrials: readonly CalorimetryTrial[] = [
  {
    id: 'naoh',
    label: 'NaOH',
    cupId: 'calorimeter',
    stockId: 'naoh-solid-portion',
    soluteId: 'naoh-solid',
    dissolvedId: 'naoh-dissolved',
    soluteG: 4,
    molarMass: 39.997,
    baselineStepId: 'naoh-baseline',
    finalStepId: 'naoh-final',
  },
  {
    id: 'nh4no3',
    label: 'NH₄NO₃',
    cupId: 'calorimeter~2',
    stockId: 'ammonium-nitrate-portion',
    soluteId: 'nh4no3-solid',
    dissolvedId: 'nh4no3-dissolved',
    soluteG: 4,
    molarMass: 80.043,
    baselineStepId: 'nh4no3-baseline',
    finalStepId: 'nh4no3-final',
  },
]
const volume = (id: string): Criterion[] => [
  { kind: 'volume', containerId: id, operator: 'eq', value: 100 },
]
const done = (t: CalorimetryTrial): Criterion[] => [
  ...volume(t.id + '-cup'),
  { kind: 'amount', containerId: t.id + '-cup', substanceId: t.soluteId, operator: 'eq', value: 0 },
  {
    kind: 'amount',
    containerId: t.id + '-cup',
    substanceId: t.dissolvedId,
    operator: 'eq',
    value: 4,
  },
]
const steps: GuidedStepDefinition[] = calorimetryTrials.flatMap((t) => [
  {
    id: `${t.id}-water`,
    title: `Prepare the ${t.label} Cup`,
    instruction: `Open the ${t.label} cup lid and pour 100 mL of water into it. Keep the two trials separate.`,
    expectedAction: {
      kind: 'transfer',
      from: 'water-stock',
      to: t.id + '-cup',
      substanceId: 'water',
    },
    completeWhen: volume(t.id + '-cup'),
  },
  {
    id: t.baselineStepId,
    title: `Record ${t.label} Baseline`,
    instruction: 'Close the lid and record the current thermometer reading to the nearest 0.1 °C.',
    expectedAction: { kind: 'observe' },
    completeWhen: [
      ...volume(t.id + '-cup'),
      {
        kind: 'amount',
        containerId: t.id + '-stock',
        substanceId: t.soluteId,
        operator: 'eq',
        value: 4,
      },
    ],
  },
  {
    id: `${t.id}-solute`,
    title: `Add the ${t.label} Portion`,
    instruction: `Open the lid and use Add 1 g ${t.label}. Add the pre-weighed 4 g virtual portion gradually to the water. Do not mix the two solutes.`,
    expectedAction: {
      kind: 'transfer',
      from: t.id + '-stock',
      to: t.id + '-cup',
      substanceId: t.soluteId,
    },
    completeWhen: [
      ...volume(t.id + '-cup'),
      {
        kind: 'amount',
        containerId: t.id + '-stock',
        substanceId: t.soluteId,
        operator: 'eq',
        value: 0,
      },
    ],
  },
  {
    id: t.finalStepId,
    title: `Record ${t.label} Temperature Change`,
    instruction:
      'Close the lid and start stirring. After all solid dissolves, record the current temperature near its maximum or minimum. Later readings show the effect of heat exchange.',
    expectedAction: { kind: 'observe' },
    completeWhen: done(t),
  },
])

/** LAB-06: owner-selected heat-of-solution activity, independent of the quarantined CuSO4 prototype. */
export const calorimetryBenchAdapter: BenchAdapterDefinition = {
  kind: 'bench',
  initialPourMl: 100,
  calorimetry: { trials: calorimetryTrials },
  core: {
    schemaVersion: 1,
    id: 'heat-of-solution-calorimetry',
    experimentId: 'exp-heat-dissolution-006',
    version: '2.0.0',
    title: 'Measuring Heat of Solution in a Calorimeter',
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 25,
      coolingPerSecond: 0.01,
      substances: [
        ...BENCH_SUBSTANCES.filter((s) => s.id === 'water'),
        {
          id: 'naoh-solid',
          name: 'Sodium Hydroxide Solid',
          formula: 'NaOH(s)',
          state: 'solid',
          color: '#ffffff',
          molarMassGPerMol: 39.997,
          hazards: ['corrosive'],
          incompatibleWith: ['nh4no3-solid', 'nh4no3-dissolved'],
        },
        {
          id: 'naoh-dissolved',
          name: 'Dissolved Sodium Hydroxide',
          formula: 'NaOH(aq)',
          state: 'aqueous',
          color: '#cde1f2',
          opacity: 0,
          molarMassGPerMol: 39.997,
          acidBase: { type: 'base', equivalentsPerMol: 1 },
          hazards: ['corrosive'],
          incompatibleWith: ['nh4no3-solid', 'nh4no3-dissolved'],
        },
        {
          id: 'nh4no3-solid',
          name: 'Ammonium Nitrate Solid',
          formula: 'NH₄NO₃(s)',
          state: 'solid',
          color: '#ffffff',
          molarMassGPerMol: 80.043,
          hazards: ['oxidizer', 'irritant'],
          incompatibleWith: ['naoh-solid', 'naoh-dissolved'],
        },
        {
          id: 'nh4no3-dissolved',
          name: 'Dissolved Ammonium Nitrate',
          formula: 'NH₄NO₃(aq)',
          state: 'aqueous',
          color: '#cde1f2',
          opacity: 0,
          molarMassGPerMol: 80.043,
          hazards: ['irritant'],
          incompatibleWith: ['naoh-solid', 'naoh-dissolved'],
        },
      ],
      containers: [
        {
          id: 'water-stock',
          equipmentId: 'beaker~2',
          label: 'Water Stock',
          capacity: { value: 250, unit: 'mL' },
          accepts: ['liquid'],
          open: true,
          initialTemperatureC: 25,
          initialContents: [{ substanceId: 'water', amount: 220 }],
        },
        ...calorimetryTrials.flatMap((t) => [
          {
            id: t.id + '-stock',
            equipmentId: t.stockId,
            label: `${t.label} Pre-weighed Portion`,
            capacity: { value: 4, unit: 'g' as const },
            accepts: ['solid' as const],
            open: true,
            initialTemperatureC: 25,
            initialContents: [{ substanceId: t.soluteId, amount: 4 }],
          },
          {
            id: t.id + '-cup',
            equipmentId: t.cupId,
            label: `${t.label} Cup`,
            capacity: { value: 250, unit: 'mL' as const },
            accepts: ['liquid' as const, 'solid' as const, 'aqueous' as const],
            open: true,
            initialTemperatureC: 25,
            thermal: {
              specificHeatJPerG: 4.18,
              cupHeatCapacityJPerK: 10,
              coolingPerSecond: 0.0007,
            },
          },
        ]),
      ],
      processes: calorimetryTrials.map((t, i) => ({
        kind: 'dissolution' as const,
        id: t.id + '-dissolution',
        soluteId: t.soluteId,
        solventId: 'water',
        dissolvedId: t.dissolvedId,
        solubilityGPer100Ml: i === 0 ? 109 : 200,
        rateGPerSecondStirred: 0.5,
        rateGPerSecondUnstirred: 0.05,
        enthalpyKjPerMol: i === 0 ? -44.51 : 25.69,
      })),
      reactions: [],
    },
    allowedEquipment: ['beaker~2', ...calorimetryTrials.flatMap((t) => [t.stockId, t.cupId])],
    allowedSubstances: [
      'water',
      'naoh-solid',
      'naoh-dissolved',
      'nh4no3-solid',
      'nh4no3-dissolved',
    ],
    hazards: ['corrosive', 'oxidizer', 'irritant'],
    guidedSteps: steps,
    successCriteria: calorimetryTrials.flatMap(done),
  },
  activities: Object.fromEntries(
    calorimetryTrials.flatMap((t) => [
      [
        t.baselineStepId,
        { kind: 'temperature' as const, containerId: t.cupId, phase: 'baseline' as const },
      ],
      [
        t.finalStepId,
        { kind: 'temperature' as const, containerId: t.cupId, phase: 'final' as const },
      ],
    ]),
  ),
  initialLayout: {
    placedIds: ['beaker~2', ...calorimetryTrials.flatMap((t) => [t.stockId, t.cupId])],
    positions: {
      'beaker~2': { x: 0, z: -0.7 },
      'naoh-solid-portion': { x: -1.7, z: -0.6 },
      'ammonium-nitrate-portion': { x: 1.7, z: -0.6 },
      calorimeter: { x: -1, z: 0.5 },
      'calorimeter~2': { x: 1, z: 0.5 },
    },
    rotations: {
      'beaker~2': 0,
      'naoh-solid-portion': 0,
      'ammonium-nitrate-portion': 0,
      calorimeter: 0,
      'calorimeter~2': 0,
    },
    relationships: {},
  },
}
