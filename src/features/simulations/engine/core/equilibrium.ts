import { amountOf, readVolumeMl } from './state.ts'
import type { ChemistryDefinition, LabState, ReactionRule } from './types.ts'

/** Qualitative color ramp for an uncalibrated fixed path length. */
export function ironComplexTint(concentrationMm: number) {
  const red = Math.min(1, Math.max(0, concentrationMm / 2))
  return `#${[248 - 85 * red, 227 - 209 * red, 161 - 133 * red]
    .map((channel) => Math.round(channel).toString(16).padStart(2, '0'))
    .join('')}`
}

/** A + B ⇌ C, with aqueous amounts expressed in g per millimole in the rule. */
export function binaryEquilibrium(
  definition: ChemistryDefinition,
  lab: LabState,
  containerId: string,
  rule: ReactionRule,
) {
  const volumeMl = readVolumeMl(definition, lab, containerId)
  const constant = rule.equilibriumPerMolar
  if (!constant || volumeMl <= 0) return null
  const [a, b] = rule.reactants
  const [c] = rule.products
  const mmoles = (entry: typeof a) => amountOf(lab, containerId, entry.substanceId) / entry.amount
  const freeA = mmoles(a)
  const freeB = mmoles(b)
  const complex = mmoles(c)
  const totalA = freeA + complex
  const totalB = freeB + complex
  const molarFactor = constant / volumeMl
  // Solve x = (K / V) (totalA - x)(totalB - x). Use the stable smaller root.
  const linear = 1 + molarFactor * (totalA + totalB)
  const discriminant =
    1 + 2 * molarFactor * (totalA + totalB) + (molarFactor * (totalA - totalB)) ** 2
  const target = (2 * molarFactor * totalA * totalB) / (linear + Math.sqrt(discriminant))
  return { complex, extent: target - complex, concentrationMm: (1000 * complex) / volumeMl }
}

/** Signed change in mmol for A + B ⇌ C + D, bounded by the available species. */
export function liquidEquilibrium(lab: LabState, containerId: string, rule: ReactionRule) {
  const constant = rule.equilibriumMoleRatio
  if (constant === undefined) return null
  const mmoles = (entry: ReactionRule['reactants'][number]) =>
    amountOf(lab, containerId, entry.substanceId) / entry.amount
  const [a, b] = rule.reactants.map(mmoles)
  const [c, d] = rule.products.map(mmoles)
  let lower = -Math.min(c, d)
  let upper = Math.min(a, b)
  for (let i = 0; i < 40; i++) {
    const x = (lower + upper) / 2
    if ((c + x) * (d + x) > constant * (a - x) * (b - x)) upper = x
    else lower = x
  }
  return { extent: (lower + upper) / 2, productMmol: c }
}
