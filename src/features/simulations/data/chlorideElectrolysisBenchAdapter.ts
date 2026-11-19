import {
  amountCriterion,
  benchLayout,
  defineBenchAdapter,
  liquidVessel,
} from './benchDefinitionHelpers.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'
import { chlorineGasId, copperMolarMass } from '../engine/core/electrochemistry.ts'
import type { SubstanceDefinition } from '../engine/core/types.ts'

const vessel = 'beaker-100'
const stock = 'beaker-100~2'
const electrodes = ['left', 'right'] as const
const substances: SubstanceDefinition[] = [
  {
    id: 'copper-ion',
    name: 'Dissolved Copper Ions',
    formula: 'Cu²⁺(aq)',
    state: 'aqueous',
    molarMassGPerMol: copperMolarMass,
    color: '#338fa1',
    opacity: 1,
  },
  {
    id: 'chloride-ion',
    name: 'Dissolved Chloride Ions',
    formula: 'Cl⁻(aq)',
    state: 'aqueous',
    molarMassGPerMol: 35.45,
    color: '#ffffff',
    opacity: 0,
  },
  ...electrodes.map((side): SubstanceDefinition => ({
    id: 'copper-deposit-' + side,
    name: `Copper on the ${side} Electrode`,
    formula: 'Cu(s)',
    state: 'solid',
    molarMassGPerMol: copperMolarMass,
    color: '#b76b44',
    opacity: 0,
  })),
  {
    id: chlorineGasId,
    name: 'Chlorine Routed to Virtual Extraction',
    formula: 'Cl₂(g)',
    state: 'gas',
    molarMassGPerMol: 70.9,
    color: '#cadf88',
    opacity: 0,
    hazards: ['toxic-gas'],
  },
]
const minimumDepositMg = 0.1
const volume = { kind: 'volume' as const, containerId: vessel, operator: 'eq' as const, value: 20 }
const deposit = (side: (typeof electrodes)[number]) =>
  amountCriterion(vessel, 'copper-deposit-' + side, minimumDepositMg / 1000, 'gte')

export const chlorideElectrolysisBenchAdapter = defineBenchAdapter({
  kind: 'bench',
  initialPourMl: 20,
  electrochemical: { instrumentId: 'dc-power-supply', minimumDepositMg },
  activities: {
    'right-deposit': { kind: 'cell-reading', phase: 'right-deposit', containerId: vessel },
    'left-deposit': { kind: 'cell-reading', phase: 'left-deposit', containerId: vessel },
  },
  core: {
    schemaVersion: 1,
    id: 'virtual-copper-chloride-electrolysis',
    experimentId: 'exp-electrolysis-020',
    version: '1.0.0',
    title: 'Electrolysis of Copper(II) Chloride Solution',
    allowedEquipment: [vessel, stock, 'dc-power-supply'],
    allowedSubstances: ['water', ...substances.map((s) => s.id)],
    hazards: ['toxic-gas', 'irritant'],
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 25,
      coolingPerSecond: 0,
      electrochemicalCell: { kind: 'chloride', vesselId: vessel },
      trackReleasedGas: true,
      substances: [...BENCH_SUBSTANCES.filter((s) => s.id === 'water'), ...substances],
      containers: [
        liquidVessel(vessel, 'Virtual Graphite Electrode Cell', [], ['liquid', 'aqueous', 'solid']),
        liquidVessel(stock, 'Prepared Virtual Copper(II) Chloride', [
          { substanceId: 'water', amount: 20 },
          { substanceId: 'copper-ion', amount: 0.0127092 },
          { substanceId: 'chloride-ion', amount: 0.01418 },
        ]),
      ],
      processes: [],
      reactions: [],
    },
    guidedSteps: [
      {
        id: 'fill',
        title: 'Use the Prepared Virtual Sample',
        instruction: 'Transfer the prepared virtual sample to the electrode cell.',
        expectedAction: { kind: 'transfer', from: stock, to: vessel, substanceId: 'copper-ion' },
        completeWhen: [volume],
      },
      {
        id: 'right-deposit',
        title: 'Observe the Right Cathode',
        instruction:
          'Lower both graphite electrodes, enable virtual extraction and connect the leads. Run the model with the negative lead on the right. Switch off and record its copper deposit.',
        expectedAction: { kind: 'observe' },
        completeWhen: [volume, deposit('right')],
      },
      {
        id: 'left-deposit',
        title: 'Reverse the Polarity',
        instruction:
          'With power off, swap the leads. Run the model again until copper appears on the left. Switch off and record the left deposit.',
        expectedAction: { kind: 'observe' },
        completeWhen: [volume, deposit('left'), deposit('right')],
      },
    ],
    successCriteria: [volume, deposit('left'), deposit('right')],
  },
  initialLayout: benchLayout({
    [vessel]: { x: 0.25, z: -0.48 },
    [stock]: { x: -1.15, z: -0.45 },
    'dc-power-supply': { x: 0.63, z: 0.55 },
  }),
})
