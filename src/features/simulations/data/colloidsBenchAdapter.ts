import type { BenchAdapterDefinition } from '../lib/benchAdapter.ts'
import type { GuidedStepDefinition } from '../engine/core/index.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'

const samples = [
  {
    id: 'water',
    label: 'Water Blank',
    stock: 'erlenmeyer-flask',
    vessel: 'beaker-100',
    solute: null,
    grams: 0,
  },
  {
    id: 'solution',
    label: 'Salt Solution',
    stock: 'erlenmeyer-flask~2',
    vessel: 'beaker-100~2',
    solute: 'nacl-dissolved',
    grams: 1,
  },
  {
    id: 'colloid',
    label: 'Starch Dispersion',
    stock: 'erlenmeyer-flask~3',
    vessel: 'beaker-100~3',
    solute: 'starch-particles',
    grams: 0.5,
  },
]
const amount = (id: string) => [
  { kind: 'volume' as const, containerId: id, operator: 'gte' as const, value: 49.9 },
  { kind: 'volume' as const, containerId: id, operator: 'lte' as const, value: 50.1 },
]
const steps: GuidedStepDefinition[] = samples.flatMap((s) => [
  {
    id: `fill-${s.id}`,
    title: `Prepare ${s.label}`,
    instruction: `Pour 50 mL from ${s.label} Stock into its sample beaker.`,
    expectedAction: {
      kind: 'transfer',
      from: `${s.id}-stock`,
      to: `${s.id}-sample`,
      substanceId: 'water',
    },
    completeWhen: amount(`${s.id}-sample`),
  },
  {
    id: `observe-${s.id}`,
    title: `Observe ${s.label}`,
    instruction: `Aim the light through ${s.label}, turn it on, and record how easily you can see its path from the side.`,
    expectedAction: { kind: 'observe' },
    completeWhen: amount(`${s.id}-sample`),
  },
])
/** Prepared dilute starch dispersion, not molecularly dissolved starch or an unknown-identification test. */
export const colloidsBenchAdapter: BenchAdapterDefinition = {
  kind: 'bench',
  initialPourMl: 50,
  optics: {
    sourceId: 'flashlight',
    scatteringPerGPerMl: { 'nacl-dissolved': 0.2, 'starch-particles': 100 },
  },
  core: {
    schemaVersion: 1,
    id: 'colloids-light-scattering',
    experimentId: 'exp-colloids-004',
    version: '1.0.0',
    title: 'Distinguishing Solutions and Colloids',
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 22,
      coolingPerSecond: 0.04,
      substances: [
        ...BENCH_SUBSTANCES.filter((s) => s.id === 'water'),
        {
          id: 'nacl-dissolved',
          name: 'Dissolved Sodium Chloride',
          formula: 'NaCl(aq)',
          state: 'aqueous',
          color: '#ffffff',
          opacity: 0,
          molarMassGPerMol: 58.443,
        },
        {
          id: 'starch-particles',
          name: 'Dispersed Starch Particles',
          formula: '(C₆H₁₀O₅)n',
          state: 'solid',
          suspended: true,
          color: '#f3f0e6',
          opacity: 0.5,
        },
      ],
      processes: [],
      reactions: [],
      containers: samples.flatMap((s) => [
        {
          id: `${s.id}-stock`,
          equipmentId: s.stock,
          label: `${s.label} Stock`,
          capacity: { value: 250, unit: 'mL' as const },
          accepts: ['liquid' as const, 'aqueous' as const, 'solid' as const],
          open: true,
          initialContents: [
            { substanceId: 'water', amount: 100 },
            ...(s.solute ? [{ substanceId: s.solute, amount: s.grams }] : []),
          ],
        },
        {
          id: `${s.id}-sample`,
          equipmentId: s.vessel,
          label: s.label,
          capacity: { value: 100, unit: 'mL' as const },
          accepts: ['liquid' as const, 'aqueous' as const, 'solid' as const],
          open: true,
        },
      ]),
    },
    allowedEquipment: [...samples.flatMap((s) => [s.stock, s.vessel]), 'flashlight'],
    allowedSubstances: ['water', 'nacl-dissolved', 'starch-particles'],
    hazards: [],
    guidedSteps: steps,
    successCriteria: samples.flatMap((s) => amount(`${s.id}-sample`)),
  },
  activities: Object.fromEntries(
    samples.map((s) => [`observe-${s.id}`, { kind: 'optical' as const, containerId: s.vessel }]),
  ),
  initialLayout: {
    placedIds: [...samples.flatMap((s) => [s.stock, s.vessel]), 'flashlight'],
    positions: Object.fromEntries([
      ...samples.flatMap((s, i) => [
        [s.stock, { x: (i - 1) * 1.7, z: -0.7 }],
        [s.vessel, { x: (i - 1) * 1.5, z: 0.6 }],
      ]),
      ['flashlight', { x: -2.4, z: 1 }],
    ]),
    rotations: Object.fromEntries([
      ...samples.flatMap((s) => [
        [s.stock, 0],
        [s.vessel, 0],
      ]),
      ['flashlight', 0],
    ]),
    relationships: {},
  },
}
