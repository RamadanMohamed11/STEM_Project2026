import { defineBenchAdapter } from './benchDefinitionHelpers.ts'
import type { BenchAdapterDefinition } from '../lib/benchAdapter.ts'
import type { Criterion, ReactionRule } from '../engine/core/index.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'
import { amountCriterion as a, liquidVessel, benchLayout } from './benchDefinitionHelpers.ts'
const halogens = [
  {
    id: 'cl2',
    label: 'Chlorine',
    mass: 70.906,
    stock: 'dropper',
    colorCode: 1,
    color: '#cbd98b',
    colorName: 'Pale green',
  },
  {
    id: 'br2',
    label: 'Bromine',
    mass: 159.808,
    stock: 'dropper~2',
    colorCode: 2,
    color: '#df9044',
    colorName: 'Orange',
  },
  {
    id: 'i2',
    label: 'Iodine',
    mass: 253.80894,
    stock: 'dropper~3',
    colorCode: 3,
    color: '#9b62cd',
    colorName: 'Violet',
  },
] as const
const halides = [
  { id: 'kcl', label: 'Chloride', mass: 74.5513, stock: 'beaker-100' },
  { id: 'kbr', label: 'Bromide', mass: 119.0023, stock: 'beaker-100~2' },
  { id: 'ki', label: 'Iodide', mass: 166.00277, stock: 'beaker-100~3' },
] as const
const matrix = [
  [0, 1],
  [0, 2],
  [1, 2],
  [1, 0],
  [2, 1],
  [2, 0],
] as const
export const displacementTrials = matrix.map(([h, s], i) => ({
  id: `trial-${i + 1}`,
  label: `${halogens[h].label} with ${halides[s].label}`,
  halideStockId: halides[s].stock,
  halogenStockId: halogens[h].stock,
  sampleId: i === 0 ? 'test-tube' : `test-tube~${i + 1}`,
  halogenId: halogens[h].id,
  halideId: halides[s].id,
  halideMl: 5,
  reagentMl: 0.4,
  solventMl: 1,
}))
const rules: ReactionRule[] = [
  {
    id: 'cl-br',
    label: 'Chlorine Displaces Bromide',
    equation: 'Cl₂(aq) + 2KBr(aq) → 2KCl(aq) + Br₂(aq)',
    reactants: [
      { substanceId: 'cl2-aq', amount: 70.906 },
      { substanceId: 'kbr', amount: 2 * 119.0023 },
    ],
    products: [
      { substanceId: 'kcl', amount: 2 * 74.5513 },
      { substanceId: 'br2-aq', amount: 159.808 },
    ],
    ratePerSecond: 0.01,
    effects: ['colorChange'],
    observation: 'Chlorine oxidizes bromide to bromine.',
  },
  {
    id: 'cl-i',
    label: 'Chlorine Displaces Iodide',
    equation: 'Cl₂(aq) + 2KI(aq) → 2KCl(aq) + I₂(aq)',
    reactants: [
      { substanceId: 'cl2-aq', amount: 70.906 },
      { substanceId: 'ki', amount: 2 * 166.00277 },
    ],
    products: [
      { substanceId: 'kcl', amount: 2 * 74.5513 },
      { substanceId: 'i2-aq', amount: 253.80894 },
    ],
    ratePerSecond: 0.01,
    effects: ['colorChange'],
    observation: 'Chlorine oxidizes iodide to iodine.',
  },
  {
    id: 'br-i',
    label: 'Bromine Displaces Iodide',
    equation: 'Br₂(aq) + 2KI(aq) → 2KBr(aq) + I₂(aq)',
    reactants: [
      { substanceId: 'br2-aq', amount: 159.808 },
      { substanceId: 'ki', amount: 2 * 166.00277 },
    ],
    products: [
      { substanceId: 'kbr', amount: 2 * 119.0023 },
      { substanceId: 'i2-aq', amount: 253.80894 },
    ],
    ratePerSecond: 0.01,
    effects: ['colorChange'],
    observation: 'Bromine oxidizes iodide to iodine.',
  },
]
const productByTrial = ['br2', 'i2', 'i2', 'br2', 'i2', 'i2']
const finalCriteria = (i: number): Criterion[] => {
  const t = displacementTrials[i]
  return [
    a(t.sampleId, 'cyclohexane', 1),
    a(t.sampleId, productByTrial[i] + '-aq', 0, 'gt'),
    a(t.sampleId, productByTrial[i] + '-org', 0, 'gt'),
    a(
      t.sampleId,
      t.halideId,
      i < 3 ? 0 : halides.find((h) => h.id === t.halideId)!.mass * 0.0000008,
    ),
    ...(i < 3
      ? [a(t.sampleId, t.halogenId + '-aq', 0), a(t.sampleId, t.halogenId + '-org', 0)]
      : []),
    { kind: 'volume', containerId: t.sampleId, operator: 'eq', value: 6.4 },
  ]
}
export const displacementBenchAdapter: BenchAdapterDefinition = defineBenchAdapter({
  kind: 'bench',
  initialPourMl: 5,
  transferAmountsMl: Object.fromEntries(displacementTrials.map((t) => ['solvent-' + t.id, 1])),
  displacement: {
    solventId: 'erlenmeyer-flask',
    trials: displacementTrials,
    species: halogens.map((h) => ({
      aqueousId: h.id + '-aq',
      organicId: h.id + '-org',
      colorCode: h.colorCode,
      color: h.color,
      colorName: h.colorName,
    })),
  },
  core: {
    schemaVersion: 1,
    id: 'halogen-displacement-extraction',
    experimentId: 'exp-halogen-displacement-010',
    version: '1.0.0',
    title: 'Halogen Displacement Reactions',
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 25,
      coolingPerSecond: 0.01,
      substances: [
        ...BENCH_SUBSTANCES.filter((s) => s.id === 'water'),
        {
          id: 'cyclohexane',
          name: 'Cyclohexane',
          formula: 'C₆H₁₂(l)',
          state: 'liquid',
          phase: 'organic',
          color: '#ffffff',
          opacity: 0,
          densityGPerMl: 0.779,
          boilingPointC: 80.7,
          hazards: ['flammable', 'irritant'],
        },
        ...halides.map((h) => ({
          id: h.id,
          name: 'Dissolved Potassium ' + h.label,
          formula: h.id === 'ki' ? 'KI(aq)' : h.id === 'kbr' ? 'KBr(aq)' : 'KCl(aq)',
          state: 'aqueous' as const,
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: h.mass,
        })),
        ...halogens.flatMap((h) => [
          {
            id: h.id + '-aq',
            name: h.label + ' in Water',
            formula: (h.id === 'cl2' ? 'Cl₂' : h.id === 'br2' ? 'Br₂' : 'I₂') + '(aq)',
            state: 'aqueous' as const,
            phase: 'aqueous' as const,
            color: h.id === 'i2' ? '#995c32' : h.color,
            opacity: 1,
            molarMassGPerMol: h.mass,
            hazards: ['irritant', 'toxic-gas'],
          },
          {
            id: h.id + '-org',
            name: h.label + ' in Cyclohexane',
            formula: (h.id === 'cl2' ? 'Cl₂' : h.id === 'br2' ? 'Br₂' : 'I₂') + '(org)',
            state: 'dissolved' as const,
            phase: 'organic' as const,
            color: h.color,
            opacity: 1,
            molarMassGPerMol: h.mass,
            hazards: ['irritant', 'toxic-gas'],
          },
        ]),
      ],
      containers: [
        ...halides.map((h) =>
          liquidVessel(h.stock, 'Potassium ' + h.label + ' Stock', [
            { substanceId: 'water', amount: 20 },
            { substanceId: h.id, amount: 0.00016 * 0.02 * h.mass },
          ]),
        ),
        ...halogens.map((h) =>
          liquidVessel(h.stock, h.label + ' Water Stock', [
            { substanceId: 'water', amount: 1 },
            { substanceId: h.id + '-aq', amount: 0.001 * 0.001 * h.mass },
          ]),
        ),
        liquidVessel('erlenmeyer-flask', 'Cyclohexane Stock', [
          { substanceId: 'cyclohexane', amount: 10 },
        ]),
        ...displacementTrials.map((t) =>
          liquidVessel(t.sampleId, t.label, [], ['liquid', 'aqueous', 'dissolved']),
        ),
      ],
      processes: halogens.map((h) => ({
        kind: 'partition' as const,
        id: 'partition-' + h.id,
        aqueousId: h.id + '-aq',
        organicId: h.id + '-org',
        distributionRatio: 10,
        ratePerSecond: 3,
      })),
      reactions: rules,
    },
    allowedEquipment: [
      ...halides.map((h) => h.stock),
      ...halogens.map((h) => h.stock),
      'erlenmeyer-flask',
      ...displacementTrials.map((t) => t.sampleId),
    ],
    allowedSubstances: [
      'water',
      'cyclohexane',
      ...halides.map((h) => h.id),
      ...halogens.flatMap((h) => [h.id + '-aq', h.id + '-org']),
    ],
    hazards: ['flammable', 'toxic-gas', 'irritant'],
    guidedSteps: displacementTrials.flatMap((t, i) => [
      {
        id: 'sample-' + t.id,
        title: 'Prepare ' + t.label,
        instruction: 'Pour 5 mL from the named halide stock into this trial’s test tube.',
        expectedAction: {
          kind: 'transfer',
          from: t.halideStockId,
          to: t.sampleId,
          substanceId: t.halideId,
        },
        completeWhen: [
          a(t.sampleId, t.halideId, halides.find((h) => h.id === t.halideId)!.mass * 0.0000008),
        ],
      },
      {
        id: 'reagent-' + t.id,
        title: 'Add the Halogen',
        instruction:
          'Use Add Halogen to deliver a 0.40 mL virtual aliquot from the matching prepared halogen water stock.',
        expectedAction: {
          kind: 'transfer',
          from: t.halogenStockId,
          to: t.sampleId,
          substanceId: t.halogenId + '-aq',
        },
        completeWhen: [{ kind: 'volume', containerId: t.sampleId, operator: 'gte', value: 5.39 }],
      },
      {
        id: 'solvent-' + t.id,
        title: 'Add the Extraction Solvent',
        instruction:
          'Pour 1 mL of cyclohexane into this tube. This virtual comparison has no flame or heating.',
        expectedAction: {
          kind: 'transfer',
          from: 'erlenmeyer-flask',
          to: t.sampleId,
          substanceId: 'cyclohexane',
        },
        completeWhen: [a(t.sampleId, 'cyclohexane', 1)],
      },
      {
        id: 'observe-' + t.id,
        title: 'Mix, Settle and Observe',
        instruction:
          'Start Mixing, wait for transfer between the layers, then Stop Mixing. Record the upper-layer color and decide whether displacement occurred.',
        expectedAction: { kind: 'observe' },
        completeWhen: finalCriteria(i),
      },
    ]),
    successCriteria: displacementTrials.flatMap((_, i) => finalCriteria(i)),
  },
  activities: Object.fromEntries(
    displacementTrials.map((t) => [
      'observe-' + t.id,
      { kind: 'phase' as const, containerId: t.sampleId, trialId: t.id },
    ]),
  ),
  initialLayout: benchLayout({
    ...Object.fromEntries(halides.map((h, i) => [h.stock, { x: -1.6 + i * 1.6, z: -0.7 }])),
    ...Object.fromEntries(halogens.map((h, i) => [h.stock, { x: -2 + i * 0.6, z: -1.1 }])),
    'erlenmeyer-flask': { x: 2, z: 0.6 },
    ...Object.fromEntries(
      displacementTrials.map((t, i) => [
        t.sampleId,
        { x: -1.6 + (i % 3) * 1.1, z: i < 3 ? 0.3 : 1 },
      ]),
    ),
  }),
})
