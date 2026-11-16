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
  | { kind: 'volume-reading'; value: number; eyeLevel: boolean; bottom: boolean }
  | { kind: 'indicator-reading'; value: number; group: PhGroup }

/** Validate a student's reading against the current engine, never a pre-filled answer. */
export function checkBenchReading(
  activity: BenchReadingActivity,
  command: ReadingCommand,
  chemistry: ChemistryDefinition,
  lab: LabState,
): string | null {
  const volume = readVolumeMl(chemistry, lab, activity.containerId)
  if (volume <= 0) return 'Add a sample before recording a reading.'
  if (!Number.isFinite(command.value)) return 'Enter a valid reading.'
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
