import type { BenchAdapterSession } from '../state/benchAdapterSession'
import type { BenchReadingActivity } from '../lib/benchAdapter'
import { benchControlClass as control } from '../lib/benchControlClass'
import { ModelReading } from './ModelReading'

export function ElectrochemicalControls({ session }: { session: BenchAdapterSession }) {
  const cell = session.cellState()
  if (!cell) return null
  return (
    <section aria-label="Cell controls" className="my-3 space-y-2">
      <h2 className="font-semibold">Daniell Cell</h2>
      <div className="flex flex-wrap gap-2">
        <button
          className={control}
          disabled={!cell.assembled || cell.running}
          onClick={() => session.operateCell('electrodes')}
        >
          {cell.immersed ? 'Lift Electrodes' : 'Lower Electrodes'}
        </button>
        <button
          className={control}
          disabled={!cell.assembled || cell.running}
          onClick={() => session.operateCell('bridge')}
        >
          {cell.bridgeSeated ? 'Lift Salt Bridge' : 'Seat Salt Bridge'}
        </button>
        <button
          className={control}
          disabled={!cell.assembled || cell.running}
          onClick={() => session.operateCell('leads')}
        >
          {cell.leadsConnected ? 'Disconnect Leads' : 'Connect Leads'}
        </button>
        <button
          className={control}
          disabled={!cell.leadsConnected || cell.running}
          onClick={() => session.operateCell('swap')}
        >
          Swap Meter Leads
        </button>
        <button
          className={control}
          disabled={!cell.ready && !cell.running}
          onClick={() => session.operateCell('power')}
        >
          {cell.running ? 'Switch Load Off' : 'Switch Load On'}
        </button>
      </div>
      <p>
        {cell.leadsConnected
          ? `Red lead: ${cell.swapped ? 'zinc' : 'copper'}. Black lead: ${cell.swapped ? 'copper' : 'zinc'}.`
          : 'Meter leads disconnected.'}
      </p>
      <p>
        {cell.running
          ? `Loaded model current: ${cell.currentMa.toFixed(1)} mA. Copper deposit: ${cell.depositMg.toFixed(2)} mg.`
          : 'Load off. The ideal meter draws no current.'}
      </p>
      <p className="text-xs text-white/80">
        After a refresh, reconnect the virtual circuit. Recorded readings and material amounts stay
        in this tab.
      </p>
    </section>
  )
}

export function CellReading({
  session,
  activity,
  disabled,
}: {
  session: BenchAdapterSession
  activity: Extract<BenchReadingActivity, { kind: 'cell-reading' }>
  disabled: boolean
}) {
  const cell = session.cellState()
  if (!cell) return null
  const phase = activity.phase
  if (phase === 'isolated')
    return (
      <div className="my-3 space-y-2">
        <p>{cell.ready ? 'The meter still has a complete path.' : 'Meter: no stable reading.'}</p>
        <button
          className={control}
          disabled={
            disabled || cell.running || cell.bridgeSeated || !cell.leadsConnected || !cell.immersed
          }
          onClick={() => session.recordReading({ kind: 'cell-reading', value: 0 })}
        >
          Record No Reading
        </button>
      </div>
    )
  const deposit = phase === 'deposit'
  return (
    <ModelReading
      label={deposit ? 'Copper Deposit (mg)' : 'Signed Voltage (V)'}
      display={
        deposit
          ? `Calculated copper deposit: ${cell.depositMg.toFixed(2)} mg.`
          : cell.voltage === null
            ? 'Meter: no stable reading.'
            : `Open-circuit meter: ${cell.voltage.toFixed(3)} V.`
      }
      disabled={
        disabled ||
        cell.running ||
        (deposit
          ? cell.depositMg < session.adapter.electrochemical!.minimumDepositMg
          : cell.voltage === null || (phase === 'negative') !== cell.swapped)
      }
      onRecord={(value) => session.recordReading({ kind: 'cell-reading', value })}
    />
  )
}
