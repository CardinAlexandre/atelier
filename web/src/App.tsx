import { useEffect, useState } from 'react'
import { fetchPlan, type Panel, type Part, type PlanResult } from './api'
import { letter } from './letter'
import { PanelView } from './PanelView'

type Row = Part & { id: number }

// Two bookcases, one with doors, to show a result right away
const EXAMPLE: Row[] = [
  { id: 1, name: 'Side', length: 1200, width: 300, quantity: 4, canRotate: false },
  { id: 2, name: 'Shelf', length: 764, width: 280, quantity: 8, canRotate: false },
  { id: 3, name: 'Top and bottom', length: 800, width: 300, quantity: 4, canRotate: false },
  { id: 4, name: 'Door', length: 700, width: 397, quantity: 2, canRotate: false },
  { id: 5, name: 'Drawer bottom', length: 380, width: 260, quantity: 4, canRotate: true },
]

interface NumberFieldProps {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  step?: number
  invalid?: boolean
}

function NumberField({ label, value, onChange, min = 1, step = 1, invalid }: NumberFieldProps) {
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

export default function App() {
  const [panel, setPanel] = useState<Panel>({ length: 2500, width: 1250 })
  const [kerf, setKerf] = useState(3.2)
  const [rows, setRows] = useState<Row[]>(EXAMPLE)
  // The plan is kept with the request it answers: the form may already have changed
  const [shown, setShown] = useState<{ panel: Panel; parts: Part[]; result: PlanResult } | null>(null)
  const [offline, setOffline] = useState(false)

  const incomplete = [panel.length, panel.width, kerf, ...rows.flatMap((r) => [r.length, r.width, r.quantity])].some(
    Number.isNaN,
  )

  useEffect(() => {
    if (incomplete) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const result = await fetchPlan({ panel, kerf, parts: rows }, controller.signal)
        setShown({ panel, parts: rows, result })
        setOffline(false)
      } catch {
        if (!controller.signal.aborted) setOffline(true)
      }
    }, 250)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [panel, kerf, rows, incomplete])

  const update = (id: number, change: Partial<Part>) =>
    setRows(rows.map((row) => (row.id === id ? { ...row, ...change } : row)))
  const add = () =>
    setRows([
      ...rows,
      { id: Math.max(0, ...rows.map((r) => r.id)) + 1, name: '', length: 600, width: 300, quantity: 1, canRotate: true },
    ])

  const errors = shown && 'errors' in shown.result ? shown.result.errors : {}
  const plan = shown && 'plan' in shown.result ? shown.result.plan : null

  return (
    <>
      <header>
        <h1>Atelier</h1>
        <p>Enter your parts, get a cutting plan that wastes as little wood as possible.</p>
      </header>

      <main>
        <form onSubmit={(event) => event.preventDefault()}>
          <fieldset>
            <legend>Panel</legend>
            <div className="fields">
              <NumberField
                label="Length (mm)"
                value={panel.length}
                invalid={!!errors.panel}
                onChange={(length) => setPanel({ ...panel, length })}
              />
              <NumberField
                label="Width (mm)"
                value={panel.width}
                invalid={!!errors.panel}
                onChange={(width) => setPanel({ ...panel, width })}
              />
              <NumberField
                label="Blade (mm)"
                value={kerf}
                min={0}
                step={0.1}
                invalid={!!errors.kerf}
                onChange={setKerf}
              />
            </div>
          </fieldset>

          <fieldset>
            <legend>Parts</legend>
            <ol className="parts">
              {rows.map((row, index) => {
                const error = errors[`parts[${index}]`]?.[0]
                return (
                  <li key={row.id}>
                    <span className={`mark tone-${index % 6}`}>{letter(index)}</span>
                    <label className="field field--name">
                      <span>Name</span>
                      <input value={row.name} onChange={(event) => update(row.id, { name: event.target.value })} />
                    </label>
                    <NumberField
                      label="Length"
                      value={row.length}
                      invalid={!!error}
                      onChange={(length) => update(row.id, { length })}
                    />
                    <NumberField
                      label="Width"
                      value={row.width}
                      invalid={!!error}
                      onChange={(width) => update(row.id, { width })}
                    />
                    <NumberField label="Qty" value={row.quantity} onChange={(quantity) => update(row.id, { quantity })} />
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={!row.canRotate}
                        onChange={(event) => update(row.id, { canRotate: !event.target.checked })}
                      />
                      Follow the grain
                    </label>
                    <button
                      type="button"
                      className="remove"
                      aria-label={`Remove part ${letter(index)}`}
                      onClick={() => setRows(rows.filter((r) => r.id !== row.id))}
                    >
                      ×
                    </button>
                    {error && <p className="error">{error}</p>}
                  </li>
                )
              })}
            </ol>
            <button type="button" className="add" onClick={add}>
              Add a part
            </button>
          </fieldset>
        </form>

        <section aria-label="Cutting plan">
          <div role="status">
            {offline && <p className="error">The server does not respond. Change a value to try again.</p>}
            {incomplete && <p className="error">Fill in the empty fields to update the plan.</p>}
            {['panel', 'kerf', 'parts'].map((key) => errors[key] && <p key={key} className="error">{errors[key][0]}</p>)}
            {plan && (
              <dl className="summary">
                <div>
                  <dt>Panels</dt>
                  <dd>{plan.panels.length}</dd>
                </div>
                <div>
                  <dt>Waste</dt>
                  <dd>{Math.round(plan.wasteRate * 100)}%</dd>
                </div>
                {plan.largestOffcut && (
                  <div>
                    <dt>Largest offcut</dt>
                    <dd>
                      {Math.floor(plan.largestOffcut.length)} × {Math.floor(plan.largestOffcut.width)} mm
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </div>
          {plan?.panels.map((placements, index) => (
            <PanelView
              key={index}
              title={`Panel ${index + 1}`}
              panel={shown!.panel}
              parts={shown!.parts}
              placements={placements}
            />
          ))}
          {plan && plan.panels.length > 0 && <p className="note">The wood grain runs from left to right. Hatched areas are offcuts.</p>}
        </section>
      </main>
    </>
  )
}
