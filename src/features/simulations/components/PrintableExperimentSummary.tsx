import { useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { formatReading, INSTRUMENT_LABELS, type MeasurementRow } from '../lib/measurementLog'
import { useMeasurementLogStore } from '../state/useMeasurementLogStore'
import './printableExperimentSummary.css'

interface SummaryReading {
  id: string
  label: string
  value: string
}

interface PrintableExperimentSummaryProps {
  experimentId: string
  title: string
  completed: boolean
  readings: readonly SummaryReading[]
  observations?: readonly string[]
  children?: ReactNode
}

const noRows: readonly MeasurementRow[] = []

export function PrintableExperimentSummary({
  experimentId,
  title,
  completed,
  readings,
  observations = [],
  children,
}: PrintableExperimentSummaryProps) {
  const headingId = useId()
  const rows = useMeasurementLogStore((state) =>
    state.experimentId === experimentId ? state.rows : noRows,
  )
  if (!completed && !readings.length && !observations.length && !rows.length) return null

  return (
    <>
      <Button
        variant="secondary"
        icon={<Printer size={17} aria-hidden="true" />}
        onClick={() => window.print()}
      >
        Print Summary
      </Button>
      {typeof document !== 'undefined' &&
        createPortal(
          <article className="experiment-print-summary" aria-labelledby={headingId}>
            <header>
              <p>STEM Virtual Lab · Experiment Summary</p>
              <h1 id={headingId}>{title}</h1>
              <p>{completed ? 'Completed' : 'In Progress'} · Virtual lab results</p>
            </header>
            {readings.length > 0 && (
              <section>
                <h2>Simulation Readings</h2>
                <dl>
                  {readings.map(({ id, label, value }) => (
                    <div key={id}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            <section>
              <h2>Recorded Measurements and Observations</h2>
              {rows.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Time</th>
                      <th scope="col">Tool or Source</th>
                      <th scope="col">Sample</th>
                      <th scope="col">Reading</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.id}>
                        <td>{row.timeS.toFixed(1)} s</td>
                        <td>{INSTRUMENT_LABELS[row.instrument]}</td>
                        <td>{row.targetLabel}</td>
                        <td>{formatReading(row.quantity, row.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No entries in the data log.</p>
              )}
              {observations.length > 0 && (
                <ul>
                  {observations.map((observation) => (
                    <li key={observation}>{observation}</li>
                  ))}
                </ul>
              )}
            </section>
            {children}
          </article>,
          document.body,
        )}
    </>
  )
}
