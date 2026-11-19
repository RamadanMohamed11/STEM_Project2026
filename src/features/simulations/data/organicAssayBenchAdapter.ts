import {
  amountCriterion,
  benchLayout,
  defineBenchAdapter,
  liquidVessel,
} from './benchDefinitionHelpers.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'
import type { Criterion, SubstanceDefinition } from '../engine/core/index.ts'

export const assayProducts = {
  water: 'hydrated-copper-sulfate',
  carbon: 'assay-calcium-carbonate',
} as const
const generatorId = 'hard-glass-tube'
const dryerId = 'test-tube'
const receiverId = 'test-tube~2'
const stockId = 'beaker-100'
const supportId = 'clamp-stand'
const steam = 'assay-water-vapour'
const co2 = 'assay-carbon-dioxide'
const drySalt = 'anhydrous-copper-sulfate'
const lime = 'calcium-hydroxide-aq'
const charge = 'sucrose-solid'
const oxide = 'copper-oxide-solid'
const copper = 'reduced-copper-solid'
const substance = (
  id: string,
  name: string,
  formula: string,
  state: SubstanceDefinition['state'],
  mass: number,
  color: string,
): SubstanceDefinition => ({ id, name, formula, state, molarMassGPerMol: mass, color, opacity: 0 })
const substances = [
  substance(charge, 'Prepared Sucrose Sample', 'C₁₂H₂₂O₁₁(s)', 'solid', 342.297, '#fff9ec'),
  substance(oxide, 'Copper(II) Oxide', 'CuO(s)', 'solid', 79.545, '#23292f'),
  substance(copper, 'Reduced Copper', 'Cu(s)', 'solid', 63.546, '#a95831'),
  substance(steam, 'Water Vapour From Sample', 'H₂O(g)', 'gas', 18.015, '#ffffff'),
  substance(co2, 'Carbon Dioxide From Sample', 'CO₂(g)', 'gas', 44.009, '#ffffff'),
  substance(drySalt, 'Anhydrous Copper(II) Sulfate', 'CuSO₄(s)', 'solid', 159.608, '#f5f1e9'),
  substance(
    assayProducts.water,
    'Blue Copper(II) Sulfate Pentahydrate',
    'CuSO₄·5H₂O(s)',
    'solid',
    249.683,
    '#4386c7',
  ),
  substance(lime, 'Dissolved Calcium Hydroxide', 'Ca(OH)₂(aq)', 'aqueous', 74.092, '#ffffff'),
  substance(assayProducts.carbon, 'Calcium Carbonate', 'CaCO₃(s)', 'solid', 100.086, '#f5f3ec'),
]
const fill: Criterion = { kind: 'volume', containerId: receiverId, operator: 'eq', value: 10 }
const finish: Criterion[] = [
  amountCriterion(dryerId, assayProducts.water, 0.003, 'gte'),
  amountCriterion(receiverId, assayProducts.carbon, 0.008, 'gte'),
  { kind: 'temperature', containerId: generatorId, operator: 'lt', value: 50 },
]

export const organicAssayBenchAdapter = defineBenchAdapter({
  kind: 'bench',
  initialPourMl: 10,
  organicAssay: {
    generatorId,
    dryerId,
    receiverId,
    stockId,
    supportId,
    moistureId: assayProducts.water,
    carbonateId: assayProducts.carbon,
  },
  activities: {
    'record-water': { kind: 'assay-reading', test: 'water', containerId: dryerId },
    'record-carbon': { kind: 'assay-reading', test: 'carbon', containerId: receiverId },
  },
  core: {
    schemaVersion: 1,
    id: 'sucrose-oxidation-evidence-train',
    experimentId: 'exp-organic-detection-021',
    version: '1.0.0',
    title: 'Detection of Carbon and Hydrogen in Organic Matter',
    allowedEquipment: [generatorId, dryerId, receiverId, stockId, supportId],
    allowedSubstances: ['water', ...substances.map((s) => s.id)],
    hazards: ['hot-surface', 'irritant'],
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 25,
      coolingPerSecond: 0.6,
      trackReleasedGas: true,
      substances: [...BENCH_SUBSTANCES.filter((s) => s.id === 'water'), ...substances],
      containers: [
        {
          ...liquidVessel(
            generatorId,
            'Protected Sample Heater',
            [
              { substanceId: charge, amount: 0.00684594 },
              { substanceId: oxide, amount: 0.0190908 },
            ],
            ['solid', 'gas'],
          ),
          open: false,
        },
        {
          ...liquidVessel(
            dryerId,
            'Dry Water Test',
            [{ substanceId: drySalt, amount: 0.01 }],
            ['solid', 'gas'],
          ),
          open: false,
        },
        liquidVessel(receiverId, 'Limewater Receiver', [], ['liquid', 'aqueous', 'solid', 'gas']),
        liquidVessel(stockId, 'Prepared Virtual Limewater', [
          { substanceId: 'water', amount: 10 },
          { substanceId: lime, amount: 0.0111138 },
        ]),
      ],
      gasOutlets: [
        { id: 'to-water-test', from: generatorId, to: dryerId, passThroughSpecies: [steam, co2] },
        { id: 'to-limewater', from: dryerId, to: receiverId, passThroughSpecies: [co2] },
      ],
      processes: [],
      reactions: [
        {
          id: 'sucrose-oxidation',
          label: 'Model Oxidation of Sucrose',
          equation: 'C₁₂H₂₂O₁₁(s) + 24CuO(s) → 12CO₂(g) + 11H₂O(g) + 24Cu(s)',
          reactants: [
            { substanceId: charge, amount: 0.342297 },
            { substanceId: oxide, amount: 1.90908 },
          ],
          products: [
            { substanceId: co2, amount: 0.528108 },
            { substanceId: steam, amount: 0.198165 },
            { substanceId: copper, amount: 1.525104 },
          ],
          conditions: { requiresHeating: true, minTemperatureC: 90, containerIds: [generatorId] },
          ratePerSecond: 0.003,
          effects: [],
          observation:
            'The chosen sample releases water vapour and carbon dioxide inside the prepared virtual apparatus.',
        },
        {
          id: 'water-hydrates-copper-sulfate',
          label: 'Hydrate Dry Copper Sulfate',
          equation: 'CuSO₄(s) + 5H₂O(g) → CuSO₄·5H₂O(s)',
          reactants: [
            { substanceId: drySalt, amount: 0.159608 },
            { substanceId: steam, amount: 0.090075 },
          ],
          products: [{ substanceId: assayProducts.water, amount: 0.249683 }],
          conditions: { containerIds: [dryerId] },
          ratePerSecond: 3,
          effects: [],
          observation: 'White anhydrous copper sulfate develops a blue hydrated region.',
        },
        {
          id: 'cloudy-limewater',
          label: 'Form Calcium Carbonate',
          equation: 'CO₂(g) + Ca(OH)₂(aq) → CaCO₃(s) + H₂O(l)',
          reactants: [
            { substanceId: co2, amount: 0.044009 },
            { substanceId: lime, amount: 0.074092 },
          ],
          products: [
            { substanceId: assayProducts.carbon, amount: 0.100086 },
            { substanceId: 'water', amount: 0.018015 },
          ],
          conditions: { containerIds: [receiverId] },
          ratePerSecond: 3,
          effects: ['precipitate'],
          observation:
            'Carbon dioxide forms a white calcium carbonate suspension in the limewater.',
        },
      ],
    },
    guidedSteps: [
      {
        id: 'fill-limewater',
        title: 'Add the Prepared Limewater',
        instruction: 'Transfer the prepared virtual limewater portion into the receiver.',
        expectedAction: { kind: 'transfer', from: stockId, to: receiverId, substanceId: lime },
        completeWhen: [fill],
      },
      {
        id: 'record-water',
        title: 'Observe Evidence for Hydrogen',
        instruction:
          'Connect the two-test path and start the virtual heater. When both tests are visible, switch the heater off and let the tube cool. Record the dry water test.',
        expectedAction: { kind: 'observe' },
        completeWhen: finish,
      },
      {
        id: 'record-carbon',
        title: 'Observe Evidence for Carbon',
        instruction: 'Check the cooled, isolated setup and record the change in limewater.',
        expectedAction: { kind: 'observe' },
        completeWhen: finish,
      },
    ],
    successCriteria: finish,
  },
  initialLayout: benchLayout({
    [generatorId]: { x: -1.2, z: -0.22 },
    [supportId]: { x: -1.59, z: -0.63 },
    [dryerId]: { x: 0, z: -0.22 },
    [receiverId]: { x: 0.92, z: -0.22 },
    [stockId]: { x: 1.58, z: 0.55 },
  }),
})
