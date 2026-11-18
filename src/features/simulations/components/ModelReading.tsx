import { useState } from 'react'
import { benchControlClass as control } from '../lib/benchControlClass'

export function ModelReading({
  label,
  display,
  disabled,
  onRecord,
}: {
  label: string
  display: string
  disabled: boolean
  onRecord: (value: number) => void
}) {
  const [value, setValue] = useState('')
  return (
    <form
      className="my-3 space-y-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (value.trim() && !disabled) onRecord(Number(value))
      }}
    >
      <p>{display}</p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1">
          {label}
          <input
            className={control + ' w-36 max-w-full'}
            type="number"
            inputMode="decimal"
            step="any"
            required
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
        </label>
        <button className={control} disabled={disabled}>
          Record Reading
        </button>
      </div>
    </form>
  )
}
