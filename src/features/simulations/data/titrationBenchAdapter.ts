import type { BenchAdapterDefinition } from '../lib/benchAdapter.ts'
import type { CoreExperimentDefinition } from '../engine/core/index.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'

const endpoint = [
  { kind: 'ph' as const, containerId: 'flask', operator: 'gte' as const, value: 8.2 },
  { kind: 'ph' as const, containerId: 'flask', operator: 'lte' as const, value: 10 },
  {
    kind: 'amount' as const,
    containerId: 'flask',
    substanceId: 'hcl-aq',
    operator: 'lte' as const,
    value: 1e-9,
  },
  {
    kind: 'amount' as const,
    containerId: 'flask',
    substanceId: 'nacl-aq',
    operator: 'gte' as const,
    value: 0.11687,
  },
]
/** Corrected canonical definition: 20 mL 0.100 M HCl, titrated with 0.100 M NaOH. */
export const titrationCoreExperiment: CoreExperimentDefinition = {
  schemaVersion: 1,
  id: 'core-titration-neutralization-005',
  experimentId: 'exp-titration-005',
  version: '2.0.0',
  title: 'Acid-Base Neutralization Titration',
  chemistry: {
    schemaVersion: 1,
    ambientTemperatureC: 25,
    coolingPerSecond: 0,
    substances: [
      ...BENCH_SUBSTANCES.filter((s) => s.id === 'water'),
      {
        id: 'hcl-aq',
        name: 'Dissolved HCl',
        formula: 'HCl(aq)',
        state: 'aqueous',
        color: '#cde1f2',
        opacity: 0,
        molarMassGPerMol: 36.461,
        acidBase: { type: 'acid', equivalentsPerMol: 1 },
        hazards: ['irritant'],
      },
      {
        id: 'naoh-aq',
        name: 'Dissolved NaOH',
        formula: 'NaOH(aq)',
        state: 'aqueous',
        color: '#cde1f2',
        opacity: 0,
        molarMassGPerMol: 39.997,
        acidBase: { type: 'base', equivalentsPerMol: 1 },
        hazards: ['irritant'],
      },
      {
        id: 'nacl-aq',
        name: 'Dissolved Sodium Chloride',
        formula: 'NaCl(aq)',
        state: 'aqueous',
        color: '#ffffff',
        opacity: 0,
        molarMassGPerMol: 58.443,
      },
      {
        id: 'phenolphthalein-indicator',
        name: 'Phenolphthalein Indicator Solution (Model Trace)',
        formula: 'C₂₀H₁₄O₄',
        state: 'liquid',
        color: '#cde1f2',
        opacity: 0,
        densityGPerMl: 1,
        hazards: ['flammable'],
      },
    ],
    containers: [
      {
        id: 'acid-aliquot',
        equipmentId: 'beaker-100',
        label: 'Prepared 20 mL Acid Aliquot',
        capacity: { value: 100, unit: 'mL' },
        accepts: ['liquid', 'aqueous'],
        open: true,
        initialTemperatureC: 25,
        initialContents: [
          { substanceId: 'water', amount: 20 },
          { substanceId: 'hcl-aq', amount: 0.002 * 36.461 },
        ],
      },
      {
        id: 'flask',
        equipmentId: 'erlenmeyer-flask-100',
        label: 'Titration Flask',
        capacity: { value: 100, unit: 'mL' },
        accepts: ['liquid', 'aqueous'],
        open: true,
        initialTemperatureC: 25,
      },
      {
        id: 'burette',
        equipmentId: 'burette',
        label: '50 mL Burette',
        capacity: { value: 50, unit: 'mL' },
        accepts: ['liquid', 'aqueous'],
        open: true,
        initialTemperatureC: 25,
        initialContents: [
          { substanceId: 'water', amount: 45 },
          { substanceId: 'naoh-aq', amount: 0.0045 * 39.997 },
        ],
      },
      {
        id: 'indicator',
        equipmentId: 'dropper',
        label: 'Indicator Dropper',
        capacity: { value: 1, unit: 'mL' },
        accepts: ['liquid'],
        open: true,
        initialTemperatureC: 25,
        initialContents: [{ substanceId: 'phenolphthalein-indicator', amount: 0.5 }],
      },
    ],
    processes: [],
    reactions: [
      {
        id: 'hcl-naoh-neutralization',
        label: 'Strong Acid–Base Neutralization',
        equation: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)',
        reactants: [
          { substanceId: 'hcl-aq', amount: 0.036461 },
          { substanceId: 'naoh-aq', amount: 0.039997 },
        ],
        products: [
          { substanceId: 'nacl-aq', amount: 0.058443 },
          { substanceId: 'water', amount: 0.018015 },
        ],
        ratePerSecond: 50,
        conditions: { requiresStirring: true },
        effects: ['colorChange'],
        observation:
          'Acid and base react in a 1:1 mole ratio. Indicator color follows the mixed sample pH.',
      },
    ],
  },
  allowedEquipment: ['beaker-100', 'erlenmeyer-flask-100', 'burette', 'dropper'],
  allowedSubstances: ['water', 'hcl-aq', 'naoh-aq', 'nacl-aq', 'phenolphthalein-indicator'],
  hazards: ['irritant', 'flammable'],
  guidedSteps: [
    {
      id: 'transfer-aliquot',
      title: 'Transfer the Prepared Acid',
      instruction:
        'Pour the prepared 20 mL acid aliquot into the titration flask. The aliquot was measured before this activity.',
      expectedAction: {
        kind: 'transfer',
        from: 'acid-aliquot',
        to: 'flask',
        substanceId: 'hcl-aq',
      },
      completeWhen: [
        {
          kind: 'amount',
          containerId: 'flask',
          substanceId: 'hcl-aq',
          operator: 'eq',
          value: 0.072922,
        },
      ],
    },
    {
      id: 'add-indicator',
      title: 'Add Indicator',
      instruction:
        'Use Add Indicator to deliver two virtual 0.02 mL drops. Real drop sizes depend on the dropper.',
      expectedAction: {
        kind: 'transfer',
        from: 'indicator',
        to: 'flask',
        substanceId: 'phenolphthalein-indicator',
      },
      completeWhen: [
        {
          kind: 'amount',
          containerId: 'flask',
          substanceId: 'phenolphthalein-indicator',
          operator: 'eq',
          value: 0.04,
        },
      ],
    },
    {
      id: 'read-initial',
      title: 'Read the Initial Burette Level',
      instruction:
        'Read the bottom of the meniscus at eye level. The burette scale increases downward; it does not start at zero in this activity.',
      expectedAction: { kind: 'observe' },
      completeWhen: [{ kind: 'volume', containerId: 'burette', operator: 'eq', value: 45 }],
    },
    {
      id: 'titrate',
      title: 'Find the Endpoint',
      instruction:
        'Start Swirling. Open the stopcock and add base carefully. Use small drops near the color change, then close the stopcock at the first pale pink endpoint.',
      expectedAction: { kind: 'transfer', from: 'burette', to: 'flask', substanceId: 'naoh-aq' },
      completeWhen: endpoint,
    },
    {
      id: 'read-final',
      title: 'Record the Final Burette Reading',
      instruction:
        'With the stopcock closed, check that the endpoint lasts 30 model seconds, then record the final meniscus reading.',
      expectedAction: { kind: 'observe' },
      completeWhen: endpoint,
    },
  ],
  successCriteria: endpoint,
}
export const titrationBenchAdapter: BenchAdapterDefinition = {
  kind: 'bench',
  core: titrationCoreExperiment,
  initialPourMl: 20,
  titration: {
    buretteId: 'burette',
    flaskId: 'erlenmeyer-flask-100',
    indicatorId: 'dropper',
    indicatorMl: 0.04,
    aliquotMl: 20,
    titrantM: 0.1,
    holdSeconds: 30,
    flaskLiftM: 0.05,
  },
  activities: {
    'read-initial': { kind: 'burette', containerId: 'burette', phase: 'initial' },
    'read-final': { kind: 'burette', containerId: 'burette', phase: 'final' },
  },
  initialLayout: {
    placedIds: ['beaker-100', 'erlenmeyer-flask-100', 'burette', 'dropper'],
    positions: {
      'beaker-100': { x: -1.2, z: 0.4 },
      'erlenmeyer-flask-100': { x: 0.7, z: 0 },
      burette: { x: 0.7, z: 0 },
      dropper: { x: -0.6, z: -0.6 },
    },
    rotations: { 'beaker-100': 0, 'erlenmeyer-flask-100': 0, burette: 0, dropper: 0 },
    relationships: {},
  },
}
