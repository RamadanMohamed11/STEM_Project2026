import {
  readPh,
  readVolumeMl,
  type ChemistryDefinition,
  type LabState,
} from '../engine/core/index.ts'
import type { BenchReadingActivity } from './benchAdapter.ts'
import { phGroup, type PhGroup } from './indicators.ts'
import { phPaperReading } from './measurementLog.ts'

export type ReadingCommand =
  | { kind: 'ester-reading'; value: number }
  | { kind: 'assay-reading'; value: number }
  | { kind: 'cell-reading'; value: number }
  | { kind: 'complex-reading'; value: number }
  | { kind: 'precipitate-reading'; value: number }
  | { kind: 'gas-pair-reading'; value: number; secondValue: number }
  | { kind: 'volume-reading'; value: number; eyeLevel: boolean; bottom: boolean }
  | { kind: 'indicator-reading'; value: number; group: PhGroup }
  | { kind: 'optical-reading'; value: number }
  | { kind: 'burette-reading'; value: number; eyeLevel: boolean; bottom: boolean }
  | { kind: 'temperature-reading'; value: number }
  | { kind: 'flame-reading'; value: number }
  | { kind: 'phase-reading'; value: number; reactionOccurred: boolean }
  | { kind: 'conductivity-reading'; value: number }

export const readingInstrument = (activity: BenchReadingActivity) =>
  activity.kind === 'assay-reading' || activity.kind === 'ester-reading'
    ? activity.kind === 'ester-reading'
      ? ('ester-display' as const)
      : ('assay-view' as const)
    : activity.kind === 'cell-reading'
      ? activity.phase === 'isolated'
        ? ('circuit-view' as const)
        : activity.phase.endsWith('deposit')
          ? ('deposit-display' as const)
          : ('voltmeter' as const)
      : activity.kind === 'complex-reading'
        ? ('complex-display' as const)
        : activity.kind === 'precipitate'
          ? ('precipitate-view' as const)
          : activity.kind === 'gas-pair'
            ? ('gas-syringe' as const)
            : activity.kind === 'conductivity'
              ? ('conductivity-meter' as const)
              : activity.kind === 'flame'
                ? ('flame-view' as const)
                : activity.kind === 'phase'
                  ? ('layer-view' as const)
                  : activity.kind === 'temperature'
                    ? ('thermometer' as const)
                    : activity.kind === 'burette'
                      ? ('burette' as const)
                      : activity.kind === 'volume'
                        ? ('graduated-cylinder' as const)
                        : activity.kind === 'optical'
                          ? ('light-source' as const)
                          : ('ph-paper' as const)
export const readingQuantity = (activity: BenchReadingActivity) =>
  activity.kind === 'assay-reading' || activity.kind === 'ester-reading'
    ? activity.kind === 'ester-reading'
      ? ('ester-amount' as const)
      : ('assay-result' as const)
    : activity.kind === 'cell-reading'
      ? activity.phase === 'isolated'
        ? ('circuit-state' as const)
        : activity.phase.endsWith('deposit')
          ? ('deposit-mass' as const)
          : ('voltage' as const)
      : activity.kind === 'complex-reading'
        ? ('complex-concentration' as const)
        : activity.kind === 'precipitate'
          ? ('precipitate-color' as const)
          : activity.kind === 'gas-pair'
            ? ('gas-volume' as const)
            : activity.kind === 'conductivity'
              ? ('conductivity' as const)
              : activity.kind === 'flame'
                ? ('flame-color' as const)
                : activity.kind === 'phase'
                  ? ('layer-color' as const)
                  : activity.kind === 'temperature'
                    ? ('temperature' as const)
                    : activity.kind === 'burette'
                      ? ('titrant-volume' as const)
                      : activity.kind === 'volume'
                        ? ('volume' as const)
                        : activity.kind === 'optical'
                          ? ('visibility' as const)
                          : ('pH' as const)

/** Validate a student's reading against the current engine, never a pre-filled answer. */
export function checkBenchReading(
  activity: BenchReadingActivity,
  command: ReadingCommand,
  chemistry: ChemistryDefinition,
  lab: LabState,
): string | null {
  const volume = readVolumeMl(chemistry, lab, activity.containerId)
  if (activity.kind === 'assay-reading')
    return command.kind === 'assay-reading' && [1, 2].includes(command.value)
      ? null
      : 'Choose what you observed in this test.'
  if (activity.kind === 'precipitate')
    return command.kind === 'precipitate-reading' && [0, 1, 2, 3, 4].includes(command.value)
      ? null
      : 'Choose the observed precipitate color.'
  if (activity.kind === 'gas-pair')
    return command.kind === 'gas-pair-reading' &&
      [command.value, command.secondValue].every(
        (n) =>
          Number.isFinite(n) && n >= 0 && n <= 100 && Math.abs(n * 10 - Math.round(n * 10)) < 1e-6,
      )
      ? null
      : 'Record both syringe volumes to the nearest 0.1 mL.'
  if (activity.kind === 'flame')
    return command.kind === 'flame-reading' && [1, 2, 3, 4].includes(command.value)
      ? null
      : 'Choose a flame color.'
  if (activity.kind === 'phase')
    return command.kind === 'phase-reading' &&
      [1, 2, 3].includes(command.value) &&
      typeof command.reactionOccurred === 'boolean'
      ? null
      : 'Choose the layer color and reaction outcome.'
  if (volume <= 0) return 'Add a sample before recording a reading.'
  if (!Number.isFinite(command.value)) return 'Enter a valid reading.'
  if (activity.kind === 'ester-reading')
    return command.kind === 'ester-reading' &&
      command.value >= 0 &&
      Math.abs(command.value * 10 - Math.round(command.value * 10)) < 1e-6
      ? null
      : 'Record the amount to the nearest 0.1 mmol.'
  if (activity.kind === 'cell-reading') {
    if (command.kind !== 'cell-reading') return 'Record the circuit reading for this step.'
    if (activity.phase === 'isolated') return command.value === 0 ? null : 'Check the circuit.'
    const scale = activity.phase.endsWith('deposit') ? 100 : 1000
    return Math.abs(command.value * scale - Math.round(command.value * scale)) < 1e-6
      ? null
      : 'Copy the reading as shown.'
  }
  if (activity.kind === 'complex-reading')
    return command.kind === 'complex-reading' &&
      command.value >= 0 &&
      command.value <= 100 &&
      Math.abs(command.value * 1000 - Math.round(command.value * 1000)) < 1e-6
      ? null
      : 'Record concentration to the nearest 0.001 mmol/L.'
  if (activity.kind === 'conductivity')
    return command.kind === 'conductivity-reading' &&
      command.value >= 0 &&
      command.value <= 100 &&
      Math.abs(command.value * 1000 - Math.round(command.value * 1000)) < 1e-6
      ? null
      : 'Record conductivity to the nearest 0.001 mS/cm.'
  if (activity.kind === 'temperature') {
    if (command.kind !== 'temperature-reading') return 'Read the thermometer first.'
    if (Math.abs(command.value * 10 - Math.round(command.value * 10)) > 1e-6)
      return 'Record temperature to the nearest 0.1 °C.'
    return Math.abs(
      command.value - (lab.containers[activity.containerId]?.temperatureC ?? Infinity),
    ) <= 0.051
      ? null
      : 'Check the current thermometer reading.'
  }
  if (activity.kind === 'burette') {
    if (command.kind !== 'burette-reading' || !command.eyeLevel || !command.bottom)
      return 'Read the bottom of the meniscus at eye level.'
    if (
      command.value < 0 ||
      command.value > 50 ||
      Math.abs(command.value * 20 - Math.round(command.value * 20)) > 1e-6
    )
      return 'Estimate the burette reading to the nearest 0.05 mL.'
    return Math.abs(command.value - (50 - volume)) <= 0.051
      ? null
      : 'Check the burette scale and try again.'
  }
  if (activity.kind === 'optical')
    return command.kind === 'optical-reading' && [0, 1].includes(command.value)
      ? null
      : 'Choose what you can see from the side.'
  if (activity.kind === 'volume') {
    if (command.kind !== 'volume-reading') return 'Read the cylinder scale first.'
    if (!command.eyeLevel) return 'Choose eye level to avoid parallax.'
    if (!command.bottom) return 'Read the bottom of the water meniscus.'
    if (
      Math.abs(
        command.value / activity.incrementMl - Math.round(command.value / activity.incrementMl),
      ) > 1e-6
    )
      return `Record to the nearest ${activity.incrementMl} mL.`
    if (Math.abs(command.value - volume) > activity.toleranceMl + 1e-6)
      return 'Check the scale and try your reading again.'
    return null
  }
  const ph = readPh(chemistry, lab, activity.containerId)
  if (command.kind !== 'indicator-reading' || ph === null)
    return 'Test the sample with Universal pH Paper first.'
  if (command.value !== phPaperReading(ph)) return 'Match the paper color to the pH chart.'
  if (command.group !== phGroup(ph))
    return 'Check whether this sample is acidic, neutral, or basic.'
  return null
}
