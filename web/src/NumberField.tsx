interface Props {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  step?: number
  invalid?: boolean
}

export function NumberField({ label, value, onChange, min = 1, step = 1, invalid }: Props) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type="number"
        inputMode="decimal"
        min={min}
        step={step}
        value={Number.isNaN(value) ? '' : value}
        aria-invalid={invalid || Number.isNaN(value)}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
    </label>
  )
}
