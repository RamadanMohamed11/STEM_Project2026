import {
  defineBenchAdapter,
  liquidVessel,
  benchLayout,
  amountCriterion as amount,
} from './benchDefinitionHelpers.ts'
import type { BenchAdapterDefinition } from '../lib/benchAdapter.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'
const control = 'erlenmeyer-flask',
  catalysed = 'erlenmeyer-flask~2',
  stock = 'beaker-1000'
const charge = (id: string) => [
  { kind: 'volume' as const, containerId: id, operator: 'gte' as const, value: 20 },
  { kind: 'volume' as const, containerId: id, operator: 'lte' as const, value: 20.1 },
  amount(id, 'hydrogen-peroxide-aq', 0.095, 'gte'),
]
const products = [
  { substanceId: 'water', amount: 0.03603 },
  { substanceId: 'oxygen-gas', amount: 0.031998 },
]
export const catalysisBenchAdapter: BenchAdapterDefinition = defineBenchAdapter({
  kind: 'bench',
  initialPourMl: 20,
  kinetics: {
    controlId: control,
    catalysedId: catalysed,
    controlSyringeId: 'gas-syringe',
    catalysedSyringeId: 'gas-syringe~2',
    catalystStockId: 'watch-glass',
    catalystId: 'manganese-dioxide',
    catalystG: 0.05,
    minimumSeconds: 30,
  },
  core: {
    schemaVersion: 1,
    id: 'peroxide-catalyst-comparison',
    experimentId: 'exp-catalysis-014',
    version: '1.0.0',
    title: 'Catalytic Decomposition of Hydrogen Peroxide',
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 25,
      coolingPerSecond: 0.01,
      trackReleasedGas: true,
      substances: [
        BENCH_SUBSTANCES.find((s) => s.id === 'water')!,
        {
          id: 'hydrogen-peroxide-aq',
          name: 'Dissolved Hydrogen Peroxide',
          formula: 'H₂O₂(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 34.014,
          hazards: ['irritant'],
        },
        {
          id: 'oxygen-gas',
          name: 'Oxygen',
          formula: 'O₂(g)',
          state: 'gas',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 31.998,
          hazards: ['oxidizer'],
        },
        {
          id: 'manganese-dioxide',
          name: 'Manganese(IV) Oxide',
          formula: 'MnO₂(s)',
          state: 'solid',
          color: '#222222',
          molarMassGPerMol: 86.936,
          hazards: ['irritant'],
        },
      ],
      containers: [
        liquidVessel(stock, 'Prepared 0.5% w/v Peroxide', [
          { substanceId: 'water', amount: 100 },
          { substanceId: 'hydrogen-peroxide-aq', amount: 0.5 },
        ]),
        liquidVessel(control, 'Control Flask', [], ['liquid', 'aqueous', 'gas']),
        liquidVessel(catalysed, 'Catalyst Flask', [], ['liquid', 'aqueous', 'solid', 'gas']),
        ...['gas-syringe', 'gas-syringe~2'].map((id, i) => ({
          ...liquidVessel(id, i ? 'Catalyst Gas Syringe' : 'Control Gas Syringe', [], ['gas']),
          open: false,
          gasMeter: { pressureKpa: 101.325, temperatureC: 25 },
        })),
        {
          id: 'watch-glass',
          equipmentId: 'watch-glass',
          label: 'Prepared MnO₂ Portion',
          capacity: { value: 1, unit: 'g' },
          accepts: ['solid'],
          open: true,
          initialContents: [{ substanceId: 'manganese-dioxide', amount: 0.05 }],
        },
      ],
      gasOutlets: [
        { id: 'control-outlet', from: control, to: 'gas-syringe' },
        { id: 'catalyst-outlet', from: catalysed, to: 'gas-syringe~2' },
      ],
      processes: [],
      reactions: [
        {
          id: 'background-decomposition',
          label: 'Slow Decomposition',
          equation: '2H₂O₂(aq) → 2H₂O(l) + O₂(g)',
          reactants: [{ substanceId: 'hydrogen-peroxide-aq', amount: 0.068028 }],
          products,
          ratePerSecond: 0.0001,
          kinetics: 'first-order',
          conditions: { containerIds: [control, catalysed] },
          effects: ['gas'],
          observation: 'Peroxide decomposes slowly without the added catalyst.',
        },
        {
          id: 'catalysed-decomposition',
          label: 'Catalysed Decomposition',
          equation: '2H₂O₂(aq) → 2H₂O(l) + O₂(g)  [MnO₂ catalyst]',
          reactants: [{ substanceId: 'hydrogen-peroxide-aq', amount: 0.068028 }],
          products,
          ratePerSecond: 0.02,
          kinetics: 'first-order',
          conditions: { containerIds: [catalysed], catalystIds: ['manganese-dioxide'] },
          effects: ['gas'],
          observation:
            'The catalyst accelerates the reaction and remains in the flask. The model does not predict real rate constants or catalyst recovery.',
        },
      ],
    },
    allowedEquipment: [
      stock,
      control,
      catalysed,
      'gas-syringe',
      'gas-syringe~2',
      'watch-glass',
      'gas-delivery-tube',
      'gas-delivery-tube~2',
    ],
    allowedSubstances: ['water', 'hydrogen-peroxide-aq', 'oxygen-gas', 'manganese-dioxide'],
    hazards: ['irritant', 'oxidizer'],
    guidedSteps: [
      {
        id: 'fill-control',
        title: 'Prepare the Control Flask',
        instruction:
          'The gas path and freely moving syringe are already connected. Pour 20 mL prepared 0.5% w/v peroxide into the control flask. This is a virtual teaching model.',
        expectedAction: {
          kind: 'transfer',
          from: stock,
          to: control,
          substanceId: 'hydrogen-peroxide-aq',
        },
        completeWhen: charge(control),
      },
      {
        id: 'fill-catalyst',
        title: 'Prepare the Comparison Flask',
        instruction:
          'Pour the same 20 mL prepared solution into the catalyst flask. Do not heat or block either outlet.',
        expectedAction: {
          kind: 'transfer',
          from: stock,
          to: catalysed,
          substanceId: 'hydrogen-peroxide-aq',
        },
        completeWhen: charge(catalysed),
      },
      {
        id: 'initial-readings',
        title: 'Record Both Starting Volumes',
        instruction:
          'Capture both syringe readings at the same model time. Enter the displayed held readings to the nearest 0.1 mL.',
        expectedAction: { kind: 'observe' },
        completeWhen: [
          { kind: 'volume', containerId: control, operator: 'gte', value: 20 },
          { kind: 'volume', containerId: catalysed, operator: 'gte', value: 20 },
        ],
      },
      {
        id: 'add-catalyst',
        title: 'Add the Prepared Catalyst',
        instruction:
          'Add the supplied 0.050 g MnO₂ portion to the comparison flask. The control gets no catalyst.',
        expectedAction: {
          kind: 'transfer',
          from: 'watch-glass',
          to: catalysed,
          substanceId: 'manganese-dioxide',
        },
        completeWhen: [amount(catalysed, 'manganese-dioxide', 0.05)],
      },
      {
        id: 'final-readings',
        title: 'Compare Gas Collection Rates',
        instruction:
          'After at least 30 active model seconds, capture both syringe readings again. Record the held values. Average rates use your volume differences and the actual captured time interval.',
        expectedAction: { kind: 'observe' },
        completeWhen: [
          amount(catalysed, 'manganese-dioxide', 0.05),
          amount('gas-syringe~2', 'oxygen-gas', 0.005, 'gte'),
        ],
      },
    ],
    successCriteria: [
      amount(catalysed, 'manganese-dioxide', 0.05),
      amount('watch-glass', 'manganese-dioxide', 0),
      amount('gas-syringe~2', 'oxygen-gas', 0.005, 'gte'),
    ],
  },
  activities: {
    'initial-readings': {
      kind: 'gas-pair',
      containerId: 'gas-syringe',
      secondContainerId: 'gas-syringe~2',
      phase: 'initial',
    },
    'final-readings': {
      kind: 'gas-pair',
      containerId: 'gas-syringe',
      secondContainerId: 'gas-syringe~2',
      phase: 'final',
    },
  },
  initialLayout: benchLayout({
    [stock]: { x: -2, z: -0.8 },
    [control]: { x: -0.8, z: 0.3 },
    [catalysed]: { x: 1, z: 0.3 },
    'gas-syringe': { x: -0.7, z: -0.8 },
    'gas-syringe~2': { x: 1.3, z: -0.8 },
    'watch-glass': { x: -2, z: 0.5 },
    'gas-delivery-tube': { x: -0.7, z: -1.2 },
    'gas-delivery-tube~2': { x: 1.2, z: -1.2 },
  }),
})
