import type { Part } from './api'
import { letter } from './letter'
import { NumberField } from './NumberField'
import { useTexts } from './texts'

interface Props {
  part: Part
  index: number
  error: boolean
  onChange: (change: Partial<Part>) => void
  onRemove: () => void
}

export function PartRow({ part, index, error, onChange, onRemove }: Props) {
  const t = useTexts()

  return (
    <li>
      <span className={`mark tone-${index % 6}`}>{letter(index)}</span>
      <label className="field field--name">
        <span>{t.name}</span>
        <input value={part.name} onChange={(event) => onChange({ name: event.target.value })} />
      </label>
      <NumberField label={t.length} value={part.length} invalid={error} onChange={(length) => onChange({ length })} />
      <NumberField label={t.width} value={part.width} invalid={error} onChange={(width) => onChange({ width })} />
      <NumberField label={t.quantity} value={part.quantity} onChange={(quantity) => onChange({ quantity })} />
      <label className="field field--grain">
        <span>{t.grain}</span>
        <input
          type="checkbox"
          checked={!part.canRotate}
          onChange={(event) => onChange({ canRotate: !event.target.checked })}
        />
      </label>
      <button type="button" className="remove" aria-label={t.remove(letter(index))} onClick={onRemove}>
        ×
      </button>
      {error && <p className="error">{t.partError}</p>}
    </li>
  )
}
