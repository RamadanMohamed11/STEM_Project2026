import {
  amountCriterion,
  benchLayout,
  defineBenchAdapter,
  liquidVessel,
} from './benchDefinitionHelpers.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'
import type { SubstanceDefinition } from '../engine/core/types.ts'

const sample = 'beaker-100'
const iron = {
  id: 'iron-three-ion',
  name: 'Iron(III) Ions',
  formula: 'Fe³⁺(aq)',
  state: 'aqueous',
  molarMassGPerMol: 55.845,
  color: '#f4d884',
  opacity: 0,
} satisfies SubstanceDefinition
const ligand = {
  id: 'thiocyanate-ion',
  name: 'Thiocyanate Ions',
  formula: 'SCN⁻(aq)',
  state: 'aqueous',
  molarMassGPerMol: 58.078,
  color: '#ffffff',
  opacity: 0,
} satisfies SubstanceDefinition
const complex = {
  id: 'iron-thiocyanate-complex',
  name: 'Iron(III) Thiocyanate Complex',
  formula: '[FeSCN]²⁺(aq)',
  state: 'aqueous',
  molarMassGPerMol: iron.molarMassGPerMol + ligand.molarMassGPerMol,
  color: '#a3121c',
  opacity: 0,
} satisfies SubstanceDefinition
const portion = (substance: typeof iron | typeof ligand | typeof complex, mmol = 1) => ({
  substanceId: substance.id,
  amount: (mmol * substance.molarMassGPerMol) / 1000,
})
const stages = [
  {
    id: 'initial',
    from: 'beaker-100~2',
    substance: ligand.id,
    dose: 10,
    total: 20,
    title: 'Mix the Prepared Sample',
    reading: 'Record the Initial Equilibrium',
  },
  {
    id: 'added-iron',
    from: 'beaker-100~3',
    substance: iron.id,
    dose: 5,
    total: 25,
    title: 'Add Iron(III) Ions',
    reading: 'Record After Adding Iron(III)',
  },
  {
    id: 'diluted',
    from: 'graduated-cylinder~2',
    substance: 'water',
    dose: 25,
    total: 50,
    title: 'Dilute the Same Sample',
    reading: 'Record After Dilution',
  },
] as const
const volume = (value: number) => [
  { kind: 'volume' as const, containerId: sample, operator: 'eq' as const, value },
]

export const equilibriumBenchAdapter = defineBenchAdapter({
  kind: 'bench',
  equilibrium: { vesselId: sample, ruleId: 'iron-thiocyanate-equilibrium' },
  transferAmountsMl: Object.fromEntries(stages.map((stage) => [stage.id, stage.dose])),
  activities: Object.fromEntries(
    stages.map((stage) => ['read-' + stage.id, { kind: 'complex-reading', containerId: sample }]),
  ),
  core: {
    schemaVersion: 1,
    id: 'reversible-iron-thiocyanate',
    experimentId: 'exp-equilibrium-018',
    version: '1.0.1',
    title: 'Chemical Equilibrium and Le Chatelier Principle',
    allowedEquipment: [sample, ...stages.map((stage) => stage.from)],
    allowedSubstances: ['water', iron.id, ligand.id, complex.id, 'potassium-ion', 'chloride-ion'],
    hazards: ['irritant'],
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 20,
      coolingPerSecond: 0,
      substances: [
        ...BENCH_SUBSTANCES.filter((s) => s.id === 'water'),
        iron,
        ligand,
        complex,
        {
          id: 'potassium-ion',
          name: 'Potassium Ions',
          formula: 'K⁺(aq)',
          state: 'aqueous',
          molarMassGPerMol: 39.098,
          color: '#ffffff',
          opacity: 0,
        },
        {
          id: 'chloride-ion',
          name: 'Chloride Ions',
          formula: 'Cl⁻(aq)',
          state: 'aqueous',
          molarMassGPerMol: 35.45,
          color: '#ffffff',
          opacity: 0,
        },
      ],
      containers: [
        liquidVessel(sample, 'Equilibrium Sample', [
          { substanceId: 'water', amount: 10 },
          portion(iron, 0.1),
          { substanceId: 'chloride-ion', amount: 0.010635 },
        ]),
        liquidVessel('beaker-100~2', 'Prepared Thiocyanate Portion', [
          { substanceId: 'water', amount: 10 },
          portion(ligand, 0.1),
          { substanceId: 'potassium-ion', amount: 0.0039098 },
        ]),
        liquidVessel('beaker-100~3', 'Prepared Iron(III) Portion', [
          { substanceId: 'water', amount: 5 },
          portion(iron, 0.1),
          { substanceId: 'chloride-ion', amount: 0.010635 },
        ]),
        liquidVessel('graduated-cylinder~2', 'Dilution Water Cylinder', [
          { substanceId: 'water', amount: 25 },
        ]),
      ].map((vessel) => ({ ...vessel, initialTemperatureC: 20 })),
      processes: [],
      reactions: [
        {
          id: 'iron-thiocyanate-equilibrium',
          label: 'Reversible Iron Thiocyanate Complex',
          equation: 'Fe³⁺(aq) + SCN⁻(aq) ⇌ [FeSCN]²⁺(aq)',
          reactants: [portion(iron), portion(ligand)],
          products: [portion(complex)],
          equilibriumPerMolar: 113,
          ratePerSecond: 2,
          conditions: { containerIds: [sample] },
          effects: [],
          observation:
            'The red complex can form or dissociate as the sample approaches equilibrium.',
        },
      ],
    },
    guidedSteps: stages.flatMap((stage) => [
      {
        id: stage.id,
        title: stage.title,
        instruction: `Transfer the prepared ${stage.dose} mL portion into the equilibrium sample.`,
        expectedAction: {
          kind: 'transfer' as const,
          from: stage.from,
          to: sample,
          substanceId: stage.substance,
        },
        completeWhen: volume(stage.total),
      },
      {
        id: 'read-' + stage.id,
        title: stage.reading,
        instruction:
          'Wait for the color to settle. Record the calculated red complex concentration.',
        expectedAction: { kind: 'observe' as const },
        completeWhen: volume(stage.total),
      },
    ]),
    successCriteria: [...volume(50), amountCriterion(sample, complex.id, 0.001, 'gte')],
  },
  initialLayout: benchLayout({
    [sample]: { x: 0, z: 0.48 },
    'beaker-100~2': { x: -1.25, z: -0.52 },
    'beaker-100~3': { x: 0, z: -0.52 },
    'graduated-cylinder~2': { x: 1.25, z: -0.52 },
  }),
})
