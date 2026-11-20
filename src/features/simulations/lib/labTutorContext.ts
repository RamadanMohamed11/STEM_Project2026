import { useMeasurementLogStore } from '../state/useMeasurementLogStore'
import { formatReading, INSTRUMENT_LABELS } from './measurementLog'

export function getRecentTutorReadings(experimentId: string) {
  const log = useMeasurementLogStore.getState()
  if (log.experimentId !== experimentId) return []
  return log.rows
    .slice(-3)
    .map(
      (row) =>
        `${row.targetLabel || INSTRUMENT_LABELS[row.instrument]}: ${formatReading(row.quantity, row.value)}`,
    )
}
