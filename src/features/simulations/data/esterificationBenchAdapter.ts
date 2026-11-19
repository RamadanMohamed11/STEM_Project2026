import type { SubstanceDefinition } from '../engine/core/types.ts'
import { BENCH_SUBSTANCES } from '../lib/benchLiquids.ts'
import {
  amountCriterion,
  benchLayout,
  defineBenchAdapter,
  liquidVessel,
} from './benchDefinitionHelpers.ts'

const sample = 'test-tube'
const bath = 'water-bath'
const alcohol = 'beaker-100'
const dilution = 'beaker-100~2'
const liquid = (
  id: string,
  name: string,
  formula: string,
  molarMassGPerMol: number,
  densityGPerMl: number,
) =>
  ({
    id,
    name,
    formula,
    state: 'liquid',
    molarMassGPerMol,
    densityGPerMl,
    color: '#edf5ff',
    opacity: 0.24,
  }) satisfies SubstanceDefinition
const acid = liquid('ethanoic-acid', 'Ethanoic Acid', 'CH₃COOH(l)', 60.052, 1.049)
const ethanol = liquid('ethanol', 'Ethanol', 'C₂H₅OH(l)', 46.069, 0.789)
const ester = liquid('ethyl-acetate', 'Ethyl Acetate', 'CH₃COOC₂H₅(l)', 88.106, 0.902)
const water = {
  ...BENCH_SUBSTANCES.find((s) => s.id === 'water')!,
  molarMassGPerMol: 18.015,
  densityGPerMl: 1,
}
const portion = (s: typeof acid | typeof water) => ({
  substanceId: s.id,
  amount: s.molarMassGPerMol / (1000 * s.densityGPerMl),
})
const ethanolPortion = { substanceId: ethanol.id, amount: 1.8 }
const waterPortion = { substanceId: water.id, amount: 1.1 }
const ruleId = 'ethyl-acetate-equilibrium'
const stages = [
  {
    id: 'mix',
    stock: alcohol,
    portion: ethanolPortion,
    title: 'Mix the Prepared Sample',
    reading: 'Record Before Adding Water',
  },
  {
    id: 'add-water',
    stock: dilution,
    portion: waterPortion,
    title: 'Add Water to the Cooled Sample',
    reading: 'Record After Adding Water',
  },
] as const

export const esterificationBenchAdapter = defineBenchAdapter({
  kind: 'bench',
  esterification: { vesselId: sample, bathId: bath, ruleId },
  transferAmountsMl: Object.fromEntries(stages.map((stage) => [stage.id, stage.portion.amount])),
  activities: Object.fromEntries(
    stages.map((stage) => [`read-${stage.id}`, { kind: 'ester-reading', containerId: sample }]),
  ),
  core: {
    schemaVersion: 1,
    id: 'ethyl-acetate-equilibrium',
    experimentId: 'exp-esterification-023',
    version: '1.0.0',
    title: 'Synthesis of Ethyl Acetate Ester',
    allowedEquipment: [sample, bath, alcohol, dilution],
    allowedSubstances: [acid.id, ethanol.id, ester.id, water.id],
    hazards: ['flammable', 'corrosive', 'hot-surface'],
    chemistry: {
      schemaVersion: 1,
      ambientTemperatureC: 25,
      coolingPerSecond: 0.65,
      substances: [acid, ethanol, ester, water],
      containers: [
        liquidVessel(sample, 'Protected Reaction Tube', [{ substanceId: acid.id, amount: 1.7 }]),
        liquidVessel(alcohol, 'Prepared Ethanol Portion', [ethanolPortion]),
        liquidVessel(dilution, 'Prepared Water Portion', [waterPortion]),
      ],
      processes: [],
      reactions: [
        {
          id: ruleId,
          label: 'Reversible Esterification',
          equation: 'CH₃COOH(l) + C₂H₅OH(l) ⇌ CH₃COOC₂H₅(l) + H₂O(l)',
          reactants: [portion(acid), portion(ethanol)],
          products: [portion(ester), portion(water)],
          equilibriumMoleRatio: 4,
          ratePerSecond: 2.5,
          conditions: { containerIds: [sample], requiresHeating: true, minTemperatureC: 45 },
          effects: [],
          observation:
            'Ethyl acetate and water form. Added water can shift the balance back toward the reactants.',
        },
      ],
    },
    guidedSteps: stages.flatMap((stage) => {
      const stockEmpty = amountCriterion(stage.stock, stage.portion.substanceId, 0)
      return [
        {
          id: stage.id,
          title: stage.title,
          instruction: 'Transfer the full prepared portion into the reaction tube.',
          expectedAction: {
            kind: 'transfer' as const,
            from: stage.stock,
            to: sample,
            substanceId: stage.portion.substanceId,
          },
          completeWhen: [stockEmpty],
        },
        {
          id: `read-${stage.id}`,
          title: stage.reading,
          instruction:
            'Warm the sample in the water bath. When the amount settles, switch the bath off, let the tube cool, and record the model reading.',
          expectedAction: { kind: 'observe' as const },
          completeWhen: [
            stockEmpty,
            amountCriterion(sample, ester.id, portion(ester).amount, 'gte'),
          ],
        },
      ]
    }),
    successCriteria: [
      amountCriterion(sample, ester.id, portion(ester).amount, 'gte'),
      amountCriterion(dilution, water.id, 0),
    ],
  },
  initialLayout: benchLayout({
    [bath]: { x: 0, z: 0.12 },
    [sample]: { x: -0.18, z: 0.08 },
    [alcohol]: { x: -1.35, z: -0.15 },
    [dilution]: { x: 1.35, z: -0.15 },
  }),
})
