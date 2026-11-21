import type { Part } from './api'
import { letter } from './letter'
import { NumberField } from './NumberField'

interface Props {
  part: Part
  index: number
  error: boolean
  onChange: (change: Partial<Part>) => void
  onRemove: () => void
}

export function PartRow({ part, index, error, onChange, onRemove }: Props) {
  return (
    <li>
      <span className={`mark tone-${index % 6}`}>{letter(index)}</span>
      <label className="field field--name">
        <span>Name</span>
        <input value={part.name} onChange={(event) => onChange({ name: event.target.value })} />
      </label>
      <NumberField label="Length" value={part.length} invalid={error} onChange={(length) => onChange({ length })} />
      <NumberField label="Width" value={part.width} invalid={error} onChange={(width) => onChange({ width })} />
      <NumberField label="Qty" value={part.quantity} onChange={(quantity) => onChange({ quantity })} />
      <label className="field field--grain">
        <span>Grain</span>
        <input
          type="checkbox"
          checked={!part.canRotate}
          onChange={(event) => onChange({ canRotate: !event.target.checked })}
        />
      </label>
      <button type="button" className="remove" aria-label={`Remove part ${letter(index)}`} onClick={onRemove}>
        ×
      </button>
      {error && <p className="error">This part must measure at least 1 mm and fit on the panel.</p>}
    </li>
  )
}
