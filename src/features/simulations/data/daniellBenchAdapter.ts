import {
  amountCriterion,
  benchLayout,
  defineBenchAdapter,
  liquidVessel,
} from './benchDefinitionHelpers.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'
import { copperMolarMass, zincMolarMass } from '../engine/core/electrochemistry.ts'
import type { SubstanceDefinition } from '../engine/core/types.ts'

const zincId = 'beaker-100'
const copperId = 'beaker-100~2'
const bridgeId = 'test-tube'
const stockId = 'beaker-100~3'
const cu = 'copper-ion'
const deposit = 'copper-deposit'
const electrode = 'zinc-metal'
const water = { substanceId: 'water', amount: 20 }
const sulfate = { substanceId: 'sulfate-ion', amount: 0.09606 }
const volume = {
  kind: 'volume' as const,
  containerId: copperId,
  operator: 'eq' as const,
  value: 20,
}
const phases = [
  [
    'positive',
    'Read the Cell Potential',
    'Lower the electrodes, seat the salt bridge and connect the meter with the red lead on copper. Record the signed reading.',
  ],
  [
    'negative',
    'Reverse the Meter Leads',
    'Swap the meter leads and record the signed reading again.',
  ],
  [
    'isolated',
    'Break the Ionic Path',
    'Lift the salt bridge while the leads still touch. Record what happens to the reading.',
  ],
  [
    'deposit',
    'Test a Load',
    'Seat the bridge again. Switch on the model load and observe copper building up. Switch the load off before recording the deposit.',
  ],
] as const
const substances: SubstanceDefinition[] = [
  {
    id: 'zinc-ion',
    name: 'Dissolved Zinc Ions',
    formula: 'Zn²⁺(aq)',
    state: 'aqueous',
    molarMassGPerMol: zincMolarMass,
    color: '#ffffff',
    opacity: 0,
  },
  {
    id: cu,
    name: 'Dissolved Copper Ions',
    formula: 'Cu²⁺(aq)',
    state: 'aqueous',
    molarMassGPerMol: copperMolarMass,
    color: '#3893cb',
    opacity: 1,
  },
  {
    id: 'sulfate-ion',
    name: 'Sulfate Ions',
    formula: 'SO₄²⁻(aq)',
    state: 'aqueous',
    molarMassGPerMol: 96.06,
    color: '#ffffff',
    opacity: 0,
  },
  {
    id: 'potassium-ion',
    name: 'Bridge Potassium Ions',
    formula: 'K⁺(aq)',
    state: 'aqueous',
    molarMassGPerMol: 39.098,
    color: '#ffffff',
    opacity: 0,
  },
  {
    id: 'nitrate-ion',
    name: 'Bridge Nitrate Ions',
    formula: 'NO₃⁻(aq)',
    state: 'aqueous',
    molarMassGPerMol: 62.004,
    color: '#ffffff',
    opacity: 0,
  },
  {
    id: electrode,
    name: 'Zinc Electrode (Model Mass)',
    formula: 'Zn(s)',
    state: 'solid',
    molarMassGPerMol: zincMolarMass,
    color: '#9bacb7',
    opacity: 0,
  },
  {
    id: deposit,
    name: 'Copper Deposit',
    formula: 'Cu(s)',
    state: 'solid',
    molarMassGPerMol: copperMolarMass,
    color: '#b76b44',
    opacity: 0,
  },
]
const minimumDepositMg = 0.15
const deposited = amountCriterion(copperId, deposit, minimumDepositMg / 1000, 'gte')

export const daniellBenchAdapter = defineBenchAdapter({
  kind: 'bench',
  initialPourMl: 20,
  electrochemical: { instrumentId: 'voltmeter', minimumDepositMg },
  activities: Object.fromEntries(
    phases.map(([phase]) => [phase, { kind: 'cell-reading', phase, containerId: copperId }]),
  ),
  core: {
    schemaVersion: 1,
    id: 'zinc-copper-daniell',
    experimentId: 'exp-daniell-cell-019',
    version: '1.0.0',
    title: 'Constructing a Daniell Galvanic Cell',
    allowedEquipment: [zincId, copperId, bridgeId, stockId, 'voltmeter'],
    allowedSubstances: ['water', ...substances.map((s) => s.id)],
    hazards: ['irritant'],
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 25,
      coolingPerSecond: 0,
      electrochemicalCell: { kind: 'daniell', zincId, copperId, bridgeId },
      substances: [...BENCH_SUBSTANCES.filter((s) => s.id === 'water'), ...substances],
      containers: [
        liquidVessel(
          zincId,
          'Zinc Half-cell',
          [
            water,
            sulfate,
            { substanceId: 'zinc-ion', amount: zincMolarMass / 1000 },
            { substanceId: electrode, amount: 1 },
          ],
          ['liquid', 'aqueous', 'solid'],
        ),
        liquidVessel(copperId, 'Copper Half-cell', [], ['liquid', 'aqueous', 'solid']),
        liquidVessel(stockId, 'Prepared Copper(II) Sulfate', [
          water,
          sulfate,
          { substanceId: cu, amount: copperMolarMass / 1000 },
        ]),
        liquidVessel(bridgeId, 'Prepared Salt Bridge', [
          { substanceId: 'water', amount: 5 },
          { substanceId: 'potassium-ion', amount: 0.039098 },
          { substanceId: 'nitrate-ion', amount: 0.062004 },
        ]),
      ],
      processes: [],
      reactions: [],
    },
    guidedSteps: [
      {
        id: 'fill-copper',
        title: 'Prepare the Copper Half-cell',
        instruction:
          'Pour the 20 mL prepared copper sulfate portion into the empty copper half-cell.',
        expectedAction: { kind: 'transfer', from: stockId, to: copperId, substanceId: cu },
        completeWhen: [volume],
      },
      ...phases.map(([id, title, instruction]) => ({
        id,
        title,
        instruction,
        expectedAction: { kind: 'observe' as const },
        completeWhen: id === 'deposit' ? [volume, deposited] : [volume],
      })),
    ],
    successCriteria: [volume, deposited],
  },
  initialLayout: benchLayout({
    [zincId]: { x: -0.7, z: -0.03 },
    [copperId]: { x: 0.7, z: -0.03 },
    [stockId]: { x: -1.65, z: -0.55 },
    [bridgeId]: { x: 0, z: -0.65 },
    voltmeter: { x: 0, z: 0.78 },
  }),
})
