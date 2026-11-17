import {
  defineBenchAdapter,
  liquidVessel,
  benchLayout,
  amountCriterion as amount,
} from './benchDefinitionHelpers.ts'
import type { BenchAdapterDefinition } from '../lib/benchAdapter.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'
import { WATER_PARTICLES, SODIUM_HYDROXIDE_PARTICLES } from './particleSpecies.ts'

const vessel = 'beaker-1000',
  stock = 'beaker-1000~2'
const product = amount(vessel, 'sodium-hydroxide-aq', 0.0869, 'gte')
export const sodiumBenchAdapter: BenchAdapterDefinition = defineBenchAdapter({
  kind: 'bench',
  initialPourMl: 500,
  sodium: {
    vesselId: vessel,
    stockId: 'watch-glass',
    toolId: 'tongs',
    shieldId: 'safety-shield',
    indicatorId: 'dropper',
    grams: 0.05,
  },
  core: {
    schemaVersion: 1,
    id: 'core-sodium-water-012',
    experimentId: 'exp-sodium-water-012',
    version: '2.0.0',
    title: 'Reaction of Sodium with Water',
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 25,
      coolingPerSecond: 0.001,
      trackReleasedGas: true,
      substances: [
        { ...BENCH_SUBSTANCES.find((s) => s.id === 'water')!, particles: WATER_PARTICLES },
        {
          id: 'sodium-metal',
          name: 'Prepared Virtual Sodium Portion',
          formula: 'Na(s)',
          state: 'solid',
          color: '#bcc7d3',
          molarMassGPerMol: 22.99,
          hazards: ['flammable', 'corrosive'],
          particles: [
            {
              species: {
                key: 'na-metal',
                formula: 'Na',
                name: 'Sodium atom in metal',
                color: '#a6b7ca',
                radius: 1,
              },
              per: 1,
            },
          ],
        },
        {
          id: 'sodium-hydroxide-aq',
          name: 'Dissolved Sodium Hydroxide',
          formula: 'NaOH(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 39.997,
          acidBase: { type: 'base', equivalentsPerMol: 1 },
          hazards: ['corrosive'],
          particles: SODIUM_HYDROXIDE_PARTICLES,
        },
        {
          id: 'hydrogen-gas',
          name: 'Hydrogen',
          formula: 'H₂(g)',
          state: 'gas',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 2.016,
          hazards: ['flammable', 'explosive'],
        },
        {
          id: 'phenolphthalein-indicator',
          name: 'Prepared Indicator',
          formula: 'Indicator solution',
          state: 'liquid',
          color: '#ffffff',
          opacity: 0,
          densityGPerMl: 1,
          hazards: ['flammable'],
        },
      ],
      containers: [
        liquidVessel(stock, 'Water Stock', [{ substanceId: 'water', amount: 800 }]),
        {
          ...liquidVessel(
            vessel,
            'Shielded Reaction Beaker',
            [],
            ['liquid', 'aqueous', 'solid', 'gas'],
          ),
          thermal: { specificHeatJPerG: 4.18, cupHeatCapacityJPerK: 10, coolingPerSecond: 0.001 },
        },
        {
          id: 'watch-glass',
          equipmentId: 'watch-glass',
          label: 'Prepared Virtual Sodium Portion',
          capacity: { value: 1, unit: 'g' },
          accepts: ['solid'],
          open: true,
          initialContents: [{ substanceId: 'sodium-metal', amount: 0.05 }],
        },
        {
          id: 'tongs',
          equipmentId: 'tongs',
          label: 'Dry Tongs',
          capacity: { value: 0.05, unit: 'g' },
          accepts: ['solid'],
          open: true,
        },
        liquidVessel('dropper', 'Prepared Indicator', [
          { substanceId: 'phenolphthalein-indicator', amount: 1 },
        ]),
      ],
      processes: [],
      reactions: [
        {
          id: 'sodium-water-redox',
          label: 'Sodium Reacts with Water',
          equation: '2Na(s) + 2H₂O(l) → 2NaOH(aq) + H₂(g)',
          reactants: [
            { substanceId: 'sodium-metal', amount: 0.4598 },
            { substanceId: 'water', amount: 0.3603 },
          ],
          products: [
            { substanceId: 'sodium-hydroxide-aq', amount: 0.79994 },
            { substanceId: 'hydrogen-gas', amount: 0.02016 },
          ],
          ratePerSecond: 0.01,
          enthalpyKjPerExtent: -3.666,
          effects: ['gas', 'heat', 'colorChange'],
          hazards: ['flammable', 'corrosive'],
          observation:
            'Sodium is consumed, hydrogen escapes and an alkaline solution forms. A flame is not guaranteed.',
        },
      ],
    },
    allowedEquipment: [
      stock,
      vessel,
      'watch-glass',
      'tongs',
      'safety-shield',
      'dropper',
      'thermometer',
      'ph-paper',
    ],
    allowedSubstances: [
      'water',
      'sodium-metal',
      'sodium-hydroxide-aq',
      'hydrogen-gas',
      'phenolphthalein-indicator',
    ],
    hazards: ['flammable', 'explosive', 'corrosive', 'hot-surface'],
    guidedSteps: [
      {
        id: 'fill-water',
        title: 'Prepare the Water',
        instruction:
          'Pour 500 mL water into the reaction beaker. This is a virtual teacher demonstration, not a student procedure.',
        expectedAction: { kind: 'transfer', from: stock, to: vessel, substanceId: 'water' },
        completeWhen: [{ kind: 'volume', containerId: vessel, operator: 'eq', value: 500 }],
      },
      {
        id: 'indicator',
        title: 'Add Prepared Indicator',
        instruction: 'Add the prepared 0.04 mL indicator dose. No flame is used.',
        expectedAction: {
          kind: 'transfer',
          from: 'dropper',
          to: vessel,
          substanceId: 'phenolphthalein-indicator',
        },
        completeWhen: [amount(vessel, 'phenolphthalein-indicator', 0.04)],
      },
      {
        id: 'baseline',
        title: 'Read the Starting Temperature',
        instruction: 'Read and record the model thermometer before adding metal.',
        expectedAction: { kind: 'observe' },
        completeWhen: [amount(vessel, 'water', 500)],
      },
      {
        id: 'take-sodium',
        title: 'Use Dry Tongs',
        instruction:
          'Position the safety shield and put on virtual goggles. Use dry tongs to pick up the supplied virtual 0.050 g portion. Real preparation and storage are teacher-only.',
        expectedAction: {
          kind: 'transfer',
          from: 'watch-glass',
          to: 'tongs',
          substanceId: 'sodium-metal',
        },
        completeWhen: [amount('tongs', 'sodium-metal', 0.05)],
      },
      {
        id: 'place-sodium',
        title: 'Place the Virtual Portion',
        instruction:
          'Behind the shield, use the tongs to place sodium on the water. Observe from a distance. Never collect or ignite gas above reacting metal.',
        expectedAction: {
          kind: 'transfer',
          from: 'tongs',
          to: vessel,
          substanceId: 'sodium-metal',
        },
        completeWhen: [amount(vessel, 'sodium-metal', 0.05)],
      },
      {
        id: 'final-temperature',
        title: 'Observe and Measure',
        instruction:
          'Wait until the sodium is consumed, then record the current temperature. The whole beaker warms only slightly at this virtual scale.',
        expectedAction: { kind: 'observe' },
        completeWhen: [product, amount(vessel, 'sodium-metal', 0)],
      },
      {
        id: 'test-solution',
        title: 'Test the Resulting Solution',
        instruction:
          'After the metal is consumed, use the virtual pH paper. Record the color estimate and sample group.',
        expectedAction: { kind: 'observe' },
        completeWhen: [product, amount(vessel, 'sodium-metal', 0)],
      },
    ],
    successCriteria: [
      product,
      amount(vessel, 'sodium-metal', 0),
      { kind: 'ph', containerId: vessel, operator: 'gte', value: 11 },
    ],
  },
  activities: {
    baseline: { kind: 'temperature', containerId: vessel, phase: 'baseline' },
    'final-temperature': { kind: 'temperature', containerId: vessel, phase: 'final' },
    'test-solution': { kind: 'indicator', containerId: vessel, indicatorId: 'universal-paper' },
  },
  initialLayout: benchLayout({
    [stock]: { x: -2, z: -1 },
    [vessel]: { x: 0, z: 0 },
    'watch-glass': { x: -1.3, z: 0 },
    tongs: { x: 1.5, z: 0 },
    dropper: { x: -0.8, z: -1 },
    'safety-shield': { x: 2, z: 1 },
    thermometer: { x: 1, z: -1 },
    'ph-paper': { x: 2, z: -1 },
  }),
})

export const sodiumBenchAdapterCore = sodiumBenchAdapter.core
