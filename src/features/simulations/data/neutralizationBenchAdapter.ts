import { defineBenchAdapter } from './benchDefinitionHelpers.ts'
import type { BenchAdapterDefinition } from '../lib/benchAdapter.ts'
import { titrationCoreExperiment } from './titrationBenchAdapter.ts'
import { amountCriterion as a, liquidVessel, benchLayout } from './benchDefinitionHelpers.ts'
const cup = 'calorimeter',
  acid = 'beaker-100',
  base = 'beaker-100~2'
const endpoint = [
  a(acid, 'hcl-aq', 0),
  a(base, 'naoh-aq', 0),
  a(cup, 'hcl-aq', 0),
  a(cup, 'naoh-aq', 0),
  a(cup, 'nacl-aq', 0.05 * 58.443),
]
/** Nominal 50 mL + 50 mL, 1.0 M stocks. Reference heat is per mmol reaction extent. */
export const neutralizationBenchAdapter: BenchAdapterDefinition = defineBenchAdapter({
  kind: 'bench',
  initialPourMl: 50,
  neutralization: {
    cupId: cup,
    acidId: acid,
    baseId: base,
    volumeMl: 50,
    baselineStepId: 'acid-baseline',
    baseBaselineStepId: 'base-baseline',
    finalStepId: 'final-temperature',
    productId: 'nacl-aq',
    molarMass: 58.443,
  },
  core: {
    schemaVersion: 1,
    id: 'heat-neutralization-calorimetry',
    experimentId: 'exp-heat-neutralization-007',
    version: '1.0.0',
    title: 'Determination of the Heat of Neutralization',
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 25,
      coolingPerSecond: 0.01,
      substances: titrationCoreExperiment.chemistry.substances
        .filter((s) => s.id !== 'phenolphthalein-indicator')
        .map((s) =>
          s.id === 'water' ? s : { ...s, hazards: s.id === 'nacl-aq' ? [] : ['corrosive'] },
        ),
      containers: [
        liquidVessel(acid, 'Prepared Acid Stock', [
          { substanceId: 'water', amount: 50 },
          { substanceId: 'hcl-aq', amount: 0.05 * 36.461 },
        ]),
        liquidVessel(base, 'Prepared Base Stock', [
          { substanceId: 'water', amount: 50 },
          { substanceId: 'naoh-aq', amount: 0.05 * 39.997 },
        ]),
        {
          ...liquidVessel(cup, 'Neutralization Cup'),
          thermal: { specificHeatJPerG: 4.18, cupHeatCapacityJPerK: 10, coolingPerSecond: 0.0007 },
        },
      ],
      processes: [],
      reactions: titrationCoreExperiment.chemistry.reactions.map((r) => ({
        ...r,
        id: 'calorimetric-neutralization',
        conditions: undefined,
        enthalpyKjPerExtent: -0.0573,
        effects: ['heat'],
        observation: 'HCl and NaOH react as they mix. Heat follows the actual reaction extent.',
      })),
    },
    allowedEquipment: [acid, base, cup],
    allowedSubstances: ['water', 'hcl-aq', 'naoh-aq', 'nacl-aq'],
    hazards: ['corrosive'],
    guidedSteps: [
      {
        id: 'add-acid',
        title: 'Prepare the Acid Cup',
        instruction: 'Open the cup lid and pour the prepared 50 mL acid stock into it.',
        expectedAction: { kind: 'transfer', from: acid, to: cup, substanceId: 'hcl-aq' },
        completeWhen: [a(cup, 'hcl-aq', 0.05 * 36.461)],
      },
      {
        id: 'acid-baseline',
        title: 'Record Acid Temperature',
        instruction: 'Close the lid and record the acid baseline to 0.1 °C.',
        expectedAction: { kind: 'observe' },
        completeWhen: [a(cup, 'hcl-aq', 0.05 * 36.461)],
      },
      {
        id: 'base-baseline',
        title: 'Record Base Temperature',
        instruction:
          'Record the prepared base stock temperature. Both stocks must start within 0.2 °C.',
        expectedAction: { kind: 'observe' },
        completeWhen: [a(base, 'naoh-aq', 0.05 * 39.997)],
      },
      {
        id: 'mix-base',
        title: 'Mix the Prepared Stocks',
        instruction:
          'Open the lid and pour all 50 mL of base into the acid cup. Neutralization starts during mixing; it does not wait for a button.',
        expectedAction: { kind: 'transfer', from: base, to: cup, substanceId: 'naoh-aq' },
        completeWhen: endpoint,
      },
      {
        id: 'final-temperature',
        title: 'Record the Temperature Rise',
        instruction:
          'Close the lid and record the current temperature near its maximum. Heat loss continues, so late readings give different estimates.',
        expectedAction: { kind: 'observe' },
        completeWhen: endpoint,
      },
    ],
    successCriteria: endpoint,
  },
  activities: {
    'acid-baseline': { kind: 'temperature', containerId: cup, phase: 'baseline' },
    'base-baseline': { kind: 'temperature', containerId: base, phase: 'baseline' },
    'final-temperature': { kind: 'temperature', containerId: cup, phase: 'final' },
  },
  initialLayout: benchLayout({
    [acid]: { x: -1.2, z: 0 },
    [base]: { x: 1.2, z: 0 },
    [cup]: { x: 0, z: 0.6 },
  }),
})
