import type { SubstanceDefinition, ReactionRule } from '../engine/core/index.ts'
import {
  defineBenchAdapter,
  liquidVessel,
  benchLayout,
  amountCriterion as a,
} from './benchDefinitionHelpers.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'

export const cationSamples = [
  {
    id: 'copper',
    label: 'Copper(II)',
    formula: 'CuSO₄(aq)',
    mass: 159.608,
    salt: 'copper-sulfate-aq',
    solid: 'copper-hydroxide',
    solidFormula: 'Cu(OH)₂(s)',
    solidMass: 97.56,
    colorCode: 2,
    color: '#50a5ec',
    oh: 2,
    units: 1,
    dose: 0.1,
  },
  {
    id: 'iron-ii',
    label: 'Iron(II)',
    formula: 'FeSO₄(aq)',
    mass: 151.907,
    salt: 'iron-ii-sulfate-aq',
    solid: 'iron-ii-hydroxide',
    solidFormula: 'Fe(OH)₂(s)',
    solidMass: 89.859,
    colorCode: 3,
    color: '#84ac82',
    oh: 2,
    units: 1,
    dose: 0.1,
  },
  {
    id: 'iron-iii',
    label: 'Iron(III)',
    formula: 'FeCl₃(aq)',
    mass: 162.204,
    salt: 'iron-iii-chloride-aq',
    solid: 'iron-iii-hydroxide',
    solidFormula: 'Fe(OH)₃(s)',
    solidMass: 106.866,
    colorCode: 4,
    color: '#9c5433',
    oh: 3,
    units: 1,
    dose: 0.15,
  },
  {
    id: 'aluminium',
    label: 'Aluminium',
    formula: 'Al₂(SO₄)₃(aq)',
    mass: 342.15,
    salt: 'aluminium-sulfate-aq',
    solid: 'aluminium-hydroxide',
    solidFormula: 'Al(OH)₃(s)',
    solidMass: 78.003,
    colorCode: 1,
    color: '#ffffff',
    oh: 6,
    units: 2,
    dose: 0.15,
  },
].map((s, i) => ({
  ...s,
  stockId: i ? 'beaker-100~' + (i + 1) : 'beaker-100',
  sampleId: i ? 'test-tube~' + (i + 1) : 'test-tube',
}))
const salts: SubstanceDefinition[] = cationSamples.flatMap((s) => [
  {
    id: s.salt,
    name: 'Prepared ' + s.label + ' Salt',
    formula: s.formula,
    state: 'aqueous',
    molarMassGPerMol: s.mass,
    color: s.id === 'aluminium' ? '#ffffff' : s.id === 'iron-iii' ? '#d6c570' : s.color,
    opacity: s.id === 'aluminium' ? 0 : 0.5,
    hazards: ['irritant'],
  },
  {
    id: s.solid,
    name: s.label + ' Hydroxide',
    formula: s.solidFormula,
    state: 'solid',
    molarMassGPerMol: s.solidMass,
    color: s.color,
    opacity: 1,
  },
])
const reactions: ReactionRule[] = cationSamples.map((s) => ({
  id: s.id + '-precipitation',
  label: s.label + ' Hydroxide Precipitation',
  equation:
    s.id === 'iron-iii'
      ? 'FeCl₃(aq) + 3NaOH(aq) → Fe(OH)₃(s) + 3NaCl(aq)'
      : s.id === 'aluminium'
        ? 'Al₂(SO₄)₃(aq) + 6NaOH(aq) → 2Al(OH)₃(s) + 3Na₂SO₄(aq)'
        : s.formula + ' + 2NaOH(aq) → ' + s.solidFormula + ' + Na₂SO₄(aq)',
  reactants: [
    { substanceId: s.salt, amount: s.mass * 0.0001 },
    { substanceId: 'sodium-hydroxide-aq', amount: 39.997 * s.oh * 0.0001 },
  ],
  products: [
    { substanceId: s.solid, amount: s.solidMass * s.units * 0.0001 },
    {
      substanceId: s.id === 'iron-iii' ? 'sodium-chloride-aq' : 'sodium-sulfate-aq',
      amount:
        (s.id === 'iron-iii' ? 58.443 * 3 : 142.042 * (s.id === 'aluminium' ? 3 : 1)) * 0.0001,
    },
  ],
  ratePerSecond: 5,
  effects: ['precipitate'],
  observation: s.label + ' ions form a finite hydroxide precipitate with hydroxide ions.',
}))
reactions.push({
  id: 'aluminium-excess-base',
  label: 'Aluminium Hydroxide Dissolves in Excess Base',
  conditions: { absentSubstanceIds: ['aluminium-sulfate-aq'] },
  equation: 'Al(OH)₃(s) + NaOH(aq) → Na[Al(OH)₄](aq)',
  reactants: [
    { substanceId: 'aluminium-hydroxide', amount: 0.0078003 },
    { substanceId: 'sodium-hydroxide-aq', amount: 0.0039997 },
  ],
  products: [{ substanceId: 'sodium-tetrahydroxyaluminate-aq', amount: 0.0118 }],
  ratePerSecond: 5,
  effects: ['colorChange'],
  observation:
    'Excess hydroxide converts the white aluminium hydroxide into dissolved tetrahydroxyaluminate. No other hydroxide is assigned this process.',
})
export const cationsBenchAdapter = defineBenchAdapter({
  kind: 'bench',
  initialPourMl: 5,
  precipitation: {
    reagentId: 'dropper',
    reagentSubstanceId: 'sodium-hydroxide-aq',
    solids: cationSamples.map((s) => ({ substanceId: s.solid, colorCode: s.colorCode })),
    doses: Object.fromEntries(
      cationSamples.flatMap((s) => [
        ['limited-' + s.id, s.dose],
        ['excess-' + s.id, 0.1],
      ]),
    ),
  },
  activities: Object.fromEntries(
    cationSamples.flatMap((s) => [
      ['observe-limited-' + s.id, { kind: 'precipitate' as const, containerId: s.sampleId }],
      ['observe-excess-' + s.id, { kind: 'precipitate' as const, containerId: s.sampleId }],
    ]),
  ),
  core: {
    schemaVersion: 1,
    id: 'cation-hydroxide-comparison',
    experimentId: 'exp-cations-016',
    version: '1.0.0',
    title: 'Cation Hydroxide Tests',
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 25,
      coolingPerSecond: 0,
      substances: [
        ...BENCH_SUBSTANCES.filter((s) => s.id === 'water'),
        ...salts,
        {
          id: 'sodium-hydroxide-aq',
          name: 'Prepared 1.0 M Sodium Hydroxide',
          formula: 'NaOH(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 39.997,
          hazards: ['corrosive'],
          acidBase: { type: 'base', equivalentsPerMol: 1 },
        },
        {
          id: 'sodium-chloride-aq',
          name: 'Dissolved Sodium Chloride',
          formula: 'NaCl(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 58.443,
        },
        {
          id: 'sodium-sulfate-aq',
          name: 'Dissolved Sodium Sulfate',
          formula: 'Na₂SO₄(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 142.042,
        },
        {
          id: 'sodium-tetrahydroxyaluminate-aq',
          name: 'Dissolved Sodium Tetrahydroxyaluminate',
          formula: 'Na⁺(aq) + [Al(OH)₄]⁻(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 118.0,
        },
      ],
      containers: [
        ...cationSamples.map((s) =>
          liquidVessel(s.stockId, 'Prepared ' + s.label + ' Sample', [
            { substanceId: 'water', amount: 5 },
            { substanceId: s.salt, amount: (s.mass * 0.00005) / s.units },
          ]),
        ),
        ...cationSamples.map((s) =>
          liquidVessel(s.sampleId, s.label + ' Test Tube', [], ['liquid', 'aqueous', 'solid']),
        ),
        liquidVessel('dropper', 'Sodium Hydroxide Dropper', [
          { substanceId: 'water', amount: 1 },
          { substanceId: 'sodium-hydroxide-aq', amount: 0.039997 },
        ]),
      ],
      processes: [],
      reactions,
    },
    allowedEquipment: [...cationSamples.flatMap((s) => [s.stockId, s.sampleId]), 'dropper'],
    allowedSubstances: [
      'water',
      ...salts.map((s) => s.id),
      'sodium-hydroxide-aq',
      'sodium-chloride-aq',
      'sodium-sulfate-aq',
      'sodium-tetrahydroxyaluminate-aq',
    ],
    hazards: ['corrosive', 'irritant'],
    guidedSteps: cationSamples.flatMap((s) => [
      {
        id: 'sample-' + s.id,
        title: 'Transfer ' + s.label + ' Sample',
        instruction:
          'Pour the prepared 5 mL ' +
          s.label +
          ' sample into its own tube. These samples each contain 0.010 M metal ions.',
        expectedAction: {
          kind: 'transfer' as const,
          from: s.stockId,
          to: s.sampleId,
          substanceId: s.salt,
        },
        completeWhen: [a(s.sampleId, s.salt, (s.mass * 0.00005) / s.units)],
      },
      {
        id: 'limited-' + s.id,
        title: 'Add Limited NaOH',
        instruction:
          'Add ' +
          s.dose.toFixed(2) +
          ' mL of prepared 1.0 M NaOH. Observe the hydroxide formed before adding more.',
        expectedAction: {
          kind: 'transfer' as const,
          from: 'dropper',
          to: s.sampleId,
          substanceId: 'sodium-hydroxide-aq',
        },
        completeWhen: [
          {
            kind: 'volume' as const,
            containerId: s.sampleId,
            operator: 'eq' as const,
            value: 5 + s.dose,
          },
        ],
      },
      {
        id: 'observe-limited-' + s.id,
        title: 'Record the First Solid',
        instruction:
          'Record the precipitate color after the limited addition. These are initial observations; air oxidation of iron(II) is not modeled.',
        expectedAction: { kind: 'observe' as const },
        completeWhen: [a(s.sampleId, s.solid, s.solidMass * 0.00005), a(s.sampleId, s.salt, 0)],
      },
      {
        id: 'excess-' + s.id,
        title: 'Add Excess NaOH',
        instruction:
          'Add another 0.10 mL of the same reagent. Compare the remaining solid with your first observation.',
        expectedAction: {
          kind: 'transfer' as const,
          from: 'dropper',
          to: s.sampleId,
          substanceId: 'sodium-hydroxide-aq',
        },
        completeWhen: [
          {
            kind: 'volume' as const,
            containerId: s.sampleId,
            operator: 'eq' as const,
            value: 5 + s.dose + 0.1,
          },
        ],
      },
      {
        id: 'observe-excess-' + s.id,
        title: 'Record the Excess-Reagent Result',
        instruction:
          'Look for a remaining solid. Record its color, or No Precipitate when the solid has dissolved.',
        expectedAction: { kind: 'observe' as const },
        completeWhen:
          s.id === 'aluminium'
            ? [a(s.sampleId, s.solid, 0), a(s.sampleId, 'sodium-tetrahydroxyaluminate-aq', 0.0059)]
            : [a(s.sampleId, s.solid, s.solidMass * 0.00005)],
      },
    ]),
    successCriteria: [
      ...cationSamples
        .filter((s) => s.id !== 'aluminium')
        .map((s) => a(s.sampleId, s.solid, s.solidMass * 0.00005)),
      a('test-tube~4', 'aluminium-hydroxide', 0),
      a('test-tube~4', 'sodium-tetrahydroxyaluminate-aq', 0.0059),
      a('dropper', 'water', 0.1),
    ],
  },
  initialLayout: benchLayout({
    ...Object.fromEntries(
      cationSamples.flatMap((s, i) => [
        [s.stockId, { x: -2.1 + i * 1.35, z: -0.85 }],
        [s.sampleId, { x: -2.1 + i * 1.35, z: 0.25 }],
      ]),
    ),
    dropper: { x: 2.65, z: 0.7 },
  }),
})
