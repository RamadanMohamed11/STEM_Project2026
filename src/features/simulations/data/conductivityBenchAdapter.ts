import { defineBenchAdapter, liquidVessel, benchLayout } from './benchDefinitionHelpers.ts'
import type { BenchAdapterDefinition } from '../lib/benchAdapter.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'
const samples = [
  {
    id: 'water',
    label: 'Water Blank',
    stock: 'beaker-1000',
    sample: 'beaker-100',
    solute: null,
    mass: 0,
  },
  {
    id: 'salt',
    label: 'Salt Solution',
    stock: 'erlenmeyer-flask',
    sample: 'beaker-100~2',
    solute: 'nacl-aq',
    mass: 58.443,
  },
  {
    id: 'acid',
    label: 'Dilute Acetic Acid',
    stock: 'erlenmeyer-flask~2',
    sample: 'beaker-100~3',
    solute: 'acetic-acid-aq',
    mass: 60.052,
  },
  {
    id: 'sugar',
    label: 'Sugar Solution',
    stock: 'erlenmeyer-flask~3',
    sample: 'beaker-100~4',
    solute: 'sucrose-aq',
    mass: 342.297,
  },
] as const
const volume = (id: string, n = 50) => [
  { kind: 'volume' as const, containerId: id, operator: 'eq' as const, value: n },
]
export const conductivityBenchAdapter: BenchAdapterDefinition = defineBenchAdapter({
  kind: 'bench',
  initialPourMl: 50,
  conductivity: {
    apparatusId: 'conductivity-apparatus',
    waterId: 'beaker-1000',
    wasteId: 'beaker~2',
    voltageRms: 1,
    cellConstantPerCm: 1,
    sampleIds: samples.map((s) => s.sample),
  },
  core: {
    schemaVersion: 1,
    id: 'dilute-solution-conductivity',
    experimentId: 'exp-conductivity-011',
    version: '1.0.0',
    title: 'Electrical Conductivity of Aqueous Solutions',
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 25,
      coolingPerSecond: 0.01,
      substances: [
        ...BENCH_SUBSTANCES.filter((s) => s.id === 'water'),
        {
          id: 'nacl-aq',
          name: 'Dissolved Sodium Chloride',
          formula: 'NaCl(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 58.443,
          conductivity: { molarContribution: 126.4 },
        },
        {
          id: 'acetic-acid-aq',
          name: 'Dissolved Acetic Acid',
          formula: 'CH₃COOH(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 60.052,
          acidBase: { type: 'acid', equivalentsPerMol: 1, dissociationConstant: 1.8e-5 },
          conductivity: { molarContribution: 40.9 },
          hazards: ['irritant'],
        },
        {
          id: 'sucrose-aq',
          name: 'Dissolved Sucrose',
          formula: 'C₁₂H₂₂O₁₁(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 342.297,
        },
      ],
      containers: [
        ...samples.map((s) =>
          liquidVessel(s.stock, s.label + ' Stock', [
            { substanceId: 'water', amount: s.id === 'water' ? 150 : 100 },
            ...(s.solute ? [{ substanceId: s.solute, amount: 0.01 * 0.1 * s.mass }] : []),
          ]),
        ),
        ...samples.map((s) => liquidVessel(s.sample, s.label)),
        liquidVessel('beaker~2', 'Rinse Waste'),
      ],
      processes: [],
      reactions: [],
    },
    allowedEquipment: [
      ...samples.flatMap((s) => [s.stock, s.sample]),
      'beaker~2',
      'conductivity-apparatus',
    ],
    allowedSubstances: ['water', 'nacl-aq', 'acetic-acid-aq', 'sucrose-aq'],
    hazards: ['irritant'],
    guidedSteps: [
      ...samples.flatMap((s) => [
        {
          id: 'sample-' + s.id,
          title: 'Prepare ' + s.label,
          instruction: `Pour 50 mL from ${s.label} Stock into its sample beaker.`,
          expectedAction: {
            kind: 'transfer' as const,
            from: s.stock,
            to: s.sample,
            substanceId: 'water',
          },
          completeWhen: volume(s.sample),
        },
        {
          id: 'read-' + s.id,
          title: 'Measure ' + s.label,
          instruction:
            'Connect the low-voltage AC circuit. With power off, place clean electrodes in this sample. Switch on and record conductivity. Switch off before lifting or rinsing.',
          expectedAction: { kind: 'observe' as const },
          completeWhen: volume(s.sample),
        },
      ]),
      {
        id: 'dilute-salt',
        title: 'Dilute the Salt Sample',
        instruction:
          'Switch off and lift the electrodes. Add 50 mL water to the original 50 mL salt sample. The dissolved salt amount stays the same.',
        expectedAction: {
          kind: 'transfer',
          from: 'beaker-1000',
          to: 'beaker-100~2',
          substanceId: 'water',
        },
        completeWhen: volume('beaker-100~2', 100),
      },
      {
        id: 'read-diluted',
        title: 'Measure the Diluted Sample',
        instruction:
          'Rinse, place clean electrodes in the diluted sample, switch on and record conductivity.',
        expectedAction: { kind: 'observe' },
        completeWhen: volume('beaker-100~2', 100),
      },
    ],
    successCriteria: samples.flatMap((s) => volume(s.sample, s.id === 'salt' ? 100 : 50)),
  },
  activities: Object.fromEntries([
    ...samples.map((s) => [
      'read-' + s.id,
      { kind: 'conductivity' as const, containerId: s.sample },
    ]),
    ['read-diluted', { kind: 'conductivity', containerId: 'beaker-100~2' }],
  ]),
  initialLayout: benchLayout({
    'beaker-1000': { x: -2, z: -1 },
    'erlenmeyer-flask': { x: -0.7, z: -1 },
    'erlenmeyer-flask~2': { x: 0.6, z: -1 },
    'erlenmeyer-flask~3': { x: 1.9, z: -1 },
    'beaker-100': { x: -1.7, z: 0 },
    'beaker-100~2': { x: -0.6, z: 0 },
    'beaker-100~3': { x: 0.5, z: 0 },
    'beaker-100~4': { x: 1.6, z: 0 },
    'beaker~2': { x: 2.5, z: 0.8 },
    'conductivity-apparatus': { x: 0, z: 1 },
  }),
})
