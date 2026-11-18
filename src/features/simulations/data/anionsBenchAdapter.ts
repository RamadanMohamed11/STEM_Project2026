import {
  defineBenchAdapter,
  liquidVessel,
  benchLayout,
  amountCriterion as a,
} from './benchDefinitionHelpers.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'

const trials = [
  {
    id: 'chloride',
    label: 'Prepared Chloride Sample',
    stockId: 'beaker-100',
    sampleId: 'test-tube',
    solute: 'sodium-chloride-aq',
    mass: 58.443,
  },
  {
    id: 'comparison',
    label: 'Prepared Nitrate Comparison',
    stockId: 'beaker-100~2',
    sampleId: 'test-tube~2',
    solute: 'sodium-nitrate-aq',
    mass: 84.995,
  },
]
export const anionsBenchAdapter = defineBenchAdapter({
  kind: 'bench',
  initialPourMl: 5,
  precipitation: {
    reagentId: 'dropper',
    reagentSubstanceId: 'silver-nitrate-aq',
    solids: [{ substanceId: 'silver-chloride', colorCode: 1 }],
    doses: Object.fromEntries(trials.map((t) => ['reagent-' + t.id, 0.5])),
  },
  activities: Object.fromEntries(
    trials.map((t) => [
      'observe-' + t.id,
      { kind: 'precipitate' as const, containerId: t.sampleId },
    ]),
  ),
  core: {
    schemaVersion: 1,
    id: 'core-anions-silver-nitrate-015',
    experimentId: 'exp-anions-015',
    version: '2.0.0',
    title: 'Chloride Test and Comparison',
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 25,
      coolingPerSecond: 0,
      substances: [
        ...BENCH_SUBSTANCES.filter((s) => s.id === 'water'),
        {
          id: 'sodium-chloride-aq',
          name: 'Prepared 0.010 M Sodium Chloride',
          formula: 'NaCl(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 58.443,
        },
        {
          id: 'sodium-nitrate-aq',
          name: 'Dissolved Sodium Nitrate',
          formula: 'NaNO₃(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 84.995,
        },
        {
          id: 'nitric-acid-aq',
          name: 'Prepared Dilute Nitric Acid',
          formula: 'HNO₃(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 63.012,
          acidBase: { type: 'acid', equivalentsPerMol: 1 },
          hazards: ['irritant'],
        },
        {
          id: 'silver-nitrate-aq',
          name: 'Prepared 0.100 M Silver Nitrate',
          formula: 'AgNO₃(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 169.873,
          hazards: ['irritant'],
        },
        {
          id: 'silver-chloride',
          name: 'Silver Chloride Precipitate',
          formula: 'AgCl(s)',
          state: 'solid',
          color: '#ffffff',
          opacity: 1,
          molarMassGPerMol: 143.321,
        },
      ],
      containers: [
        ...trials.map((t) =>
          liquidVessel(t.stockId, t.label + ' Stock', [
            { substanceId: 'water', amount: 5 },
            { substanceId: t.solute, amount: 0.00005 * t.mass },
            { substanceId: 'nitric-acid-aq', amount: 0.00005 * 63.012 },
          ]),
        ),
        ...trials.map((t) => liquidVessel(t.sampleId, t.label, [], ['liquid', 'aqueous', 'solid'])),
        liquidVessel('dropper', 'Silver Nitrate Dropper', [
          { substanceId: 'water', amount: 1 },
          { substanceId: 'silver-nitrate-aq', amount: 0.0001 * 169.873 },
        ]),
      ],
      processes: [],
      reactions: [
        {
          id: 'agcl-precipitation',
          label: 'Silver Chloride Precipitation',
          equation: 'AgNO₃(aq) + NaCl(aq) → AgCl(s) + NaNO₃(aq)',
          reactants: [
            { substanceId: 'silver-nitrate-aq', amount: 0.0169873 },
            { substanceId: 'sodium-chloride-aq', amount: 0.0058443 },
          ],
          products: [
            { substanceId: 'silver-chloride', amount: 0.0143321 },
            { substanceId: 'sodium-nitrate-aq', amount: 0.0084995 },
          ],
          ratePerSecond: 5,
          effects: ['precipitate'],
          observation:
            'Silver ions and chloride ions form a white solid. The nitrate comparison does not form this precipitate.',
        },
      ],
    },
    allowedEquipment: ['beaker-100', 'beaker-100~2', 'test-tube', 'test-tube~2', 'dropper'],
    allowedSubstances: [
      'water',
      'sodium-chloride-aq',
      'sodium-nitrate-aq',
      'nitric-acid-aq',
      'silver-nitrate-aq',
      'silver-chloride',
    ],
    hazards: ['irritant'],
    guidedSteps: trials.flatMap((t) => [
      {
        id: 'sample-' + t.id,
        title: 'Transfer ' + t.label,
        instruction:
          'Pour all 5 mL of the named prepared, nitric-acid-acidified sample into its own tube. Never use hydrochloric acid for this test.',
        expectedAction: {
          kind: 'transfer' as const,
          from: t.stockId,
          to: t.sampleId,
          substanceId: t.solute,
        },
        completeWhen: [a(t.sampleId, t.solute, 0.00005 * t.mass)],
      },
      {
        id: 'reagent-' + t.id,
        title: 'Add Silver Nitrate',
        instruction:
          'Use Add Test Reagent to deliver 0.50 mL of the prepared 0.100 M silver nitrate. Keep the dropper tip clear of the sample.',
        expectedAction: {
          kind: 'transfer' as const,
          from: 'dropper',
          to: t.sampleId,
          substanceId: 'silver-nitrate-aq',
        },
        completeWhen: [
          { kind: 'volume' as const, containerId: t.sampleId, operator: 'eq' as const, value: 5.5 },
        ],
      },
      {
        id: 'observe-' + t.id,
        title: 'Record the Observation',
        instruction:
          'Look at the sample. Record the solid color, or choose No Precipitate. Wait until the reaction has finished.',
        expectedAction: { kind: 'observe' as const },
        completeWhen:
          t.id === 'chloride'
            ? [a(t.sampleId, 'silver-chloride', 0.00716605)]
            : [a(t.sampleId, 'silver-chloride', 0), a(t.sampleId, 'silver-nitrate-aq', 0.00849365)],
      },
    ]),
    successCriteria: [
      a('test-tube', 'silver-chloride', 0.00716605),
      a('test-tube~2', 'silver-chloride', 0),
      a('test-tube~2', 'silver-nitrate-aq', 0.00849365),
      a('dropper', 'water', 0),
    ],
  },
  initialLayout: benchLayout({
    'beaker-100': { x: -1.8, z: -0.8 },
    'beaker-100~2': { x: -0.7, z: -0.8 },
    'test-tube': { x: 0.3, z: 0.3 },
    'test-tube~2': { x: 1, z: 0.3 },
    dropper: { x: 1.8, z: -0.8 },
  }),
})
