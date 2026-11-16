import { defineBenchAdapter } from './benchDefinitionHelpers.ts'
import type { BenchAdapterDefinition } from '../lib/benchAdapter.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'
import { amountCriterion as a, liquidVessel, benchLayout } from './benchDefinitionHelpers.ts'
const samples = [
  { id: 'blank', label: 'Water Blank', stock: 'erlenmeyer-flask', sample: 'beaker-100', extra: [] },
  {
    id: 'mgo',
    label: 'MgO-derived Suspension',
    stock: 'erlenmeyer-flask~2',
    sample: 'beaker-100~2',
    extra: [
      { substanceId: 'mgo-solid', amount: 0.01 },
      { substanceId: 'mgoh2-solid', amount: 0.02 },
      { substanceId: 'mgoh2-dissolved', amount: 0.000384 },
    ],
  },
  {
    id: 'co2',
    label: 'Dissolved CO₂ Sample',
    stock: 'erlenmeyer-flask~3',
    sample: 'beaker-100~3',
    extra: [{ substanceId: 'co2-dissolved', amount: 0.001 * 0.06 * 44.009 }],
  },
]
const criteria = (id: string) => [
  { kind: 'volume' as const, containerId: id, operator: 'eq' as const, value: 5 },
]
/** Owner-approved comparison of prepared MgO-derived suspension and CO2 water, with a water blank. */
export const oxideBenchAdapter: BenchAdapterDefinition = defineBenchAdapter({
  kind: 'bench',
  oxideComparison: true,
  initialPourMl: 5,
  core: {
    schemaVersion: 1,
    id: 'oxide-water-comparison',
    experimentId: 'exp-oxides-009',
    version: '2.0.0',
    title: 'Acidity and Basicity of Element Oxides',
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 25,
      coolingPerSecond: 0.01,
      substances: [
        ...BENCH_SUBSTANCES.filter((s) => s.id === 'water'),
        {
          id: 'mgo-solid',
          name: 'Residual Magnesium Oxide',
          formula: 'MgO(s)',
          state: 'solid',
          suspended: true,
          color: '#ffffff',
          opacity: 0.8,
          molarMassGPerMol: 40.304,
          hazards: ['irritant'],
        },
        {
          id: 'mgoh2-solid',
          name: 'Magnesium Hydroxide Solid',
          formula: 'Mg(OH)₂(s)',
          state: 'solid',
          suspended: true,
          color: '#ffffff',
          opacity: 0.8,
          molarMassGPerMol: 58.319,
        },
        {
          id: 'mgoh2-dissolved',
          name: 'Dissolved Magnesium Hydroxide',
          formula: 'Mg²⁺(aq) + 2OH⁻(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 58.319,
          acidBase: { type: 'base', equivalentsPerMol: 2 },
        },
        {
          id: 'co2-dissolved',
          name: 'Dissolved Carbon Dioxide',
          formula: 'CO₂(aq)',
          state: 'aqueous',
          color: '#cde1f2',
          opacity: 0,
          molarMassGPerMol: 44.009,
          acidBase: { type: 'acid', equivalentsPerMol: 1, dissociationConstant: 4.3e-7 },
        },
      ],
      containers: samples.flatMap((s) => [
        liquidVessel(
          s.stock,
          s.label + ' Stock',
          [{ substanceId: 'water', amount: 60 }, ...s.extra],
          ['liquid', 'aqueous', 'solid'],
        ),
        liquidVessel(s.sample, s.label, [], ['liquid', 'aqueous', 'solid']),
      ]),
      processes: [
        {
          kind: 'dissolution',
          id: 'limited-hydroxide-dissolution',
          soluteId: 'mgoh2-solid',
          solventId: 'water',
          dissolvedId: 'mgoh2-dissolved',
          solubilityGPer100Ml: 0.00064,
          rateGPerSecondStirred: 0.0001,
          rateGPerSecondUnstirred: 0.0001,
        },
      ],
      reactions: [],
    },
    allowedEquipment: samples.flatMap((s) => [s.stock, s.sample]),
    allowedSubstances: ['water', 'mgo-solid', 'mgoh2-solid', 'mgoh2-dissolved', 'co2-dissolved'],
    hazards: ['irritant'],
    guidedSteps: samples.flatMap((s) => [
      {
        id: 'sample-' + s.id,
        title: 'Prepare ' + s.label,
        instruction: `Pour a 5 mL sample from ${s.label} Stock. These stocks are prepared virtual materials, not a real preparation recipe.`,
        expectedAction: { kind: 'transfer', from: s.stock, to: s.sample, substanceId: 'water' },
        completeWhen: criteria(s.sample),
      },
      {
        id: 'read-' + s.id,
        title: 'Test ' + s.label,
        instruction:
          'Test the sample with Universal pH Paper, record a whole-number estimate and choose acidic, neutral or basic.',
        expectedAction: { kind: 'observe' },
        completeWhen: criteria(s.sample),
      },
    ]),
    successCriteria: [
      ...samples.flatMap((s) => criteria(s.sample)),
      a('beaker-100~2', 'mgoh2-solid', 0, 'gt'),
      a('beaker-100~3', 'co2-dissolved', 0, 'gt'),
    ],
  },
  activities: Object.fromEntries(
    samples.map((s) => [
      'read-' + s.id,
      {
        kind: 'indicator' as const,
        containerId: s.sample,
        indicatorId: 'universal-paper' as const,
      },
    ]),
  ),
  initialLayout: benchLayout(
    Object.fromEntries(
      samples.flatMap((s, i) => [
        [s.stock, { x: (i - 1) * 1.7, z: -0.7 }],
        [s.sample, { x: (i - 1) * 1.5, z: 0.6 }],
      ]),
    ),
  ),
})
