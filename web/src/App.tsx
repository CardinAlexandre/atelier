import { useEffect, useState } from 'react'
import { fetchPlan, type Panel, type Part, type PlanResult } from './api'
import { NumberField } from './NumberField'
import { PanelView } from './PanelView'
import { PartRow } from './PartRow'
import { useTheme } from './useTheme'

type Row = Part & { id: number }

// Two bookcases, one with doors, to show a result right away
const EXAMPLE: Row[] = [
  { id: 1, name: 'Side', length: 1200, width: 300, quantity: 4, canRotate: false },
  { id: 2, name: 'Shelf', length: 764, width: 280, quantity: 8, canRotate: false },
  { id: 3, name: 'Top and bottom', length: 800, width: 300, quantity: 4, canRotate: false },
  { id: 4, name: 'Door', length: 700, width: 397, quantity: 2, canRotate: false },
  { id: 5, name: 'Drawer bottom', length: 380, width: 260, quantity: 4, canRotate: true },
]

export default function App() {
  const { theme, toggle } = useTheme()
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
        <div className="wrap">
          <h1>Atelier</h1>
          <p>Cutting plans for woodworkers</p>
          <div className="settings">
            <button type="button" onClick={toggle}>
              {theme === 'dark' ? 'Light theme' : 'Dark theme'}
            </button>
          </div>
        </div>
      </header>

      <main className="wrap">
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
            <div className="parts__head" aria-hidden="true">
              <span>Name</span>
              <span>Length</span>
              <span>Width</span>
              <span>Qty</span>
              <span>Grain</span>
            </div>
            <ol className="parts">
              {rows.map((row, index) => (
                <PartRow
                  key={row.id}
                  part={row}
                  index={index}
                  error={`parts[${index}]` in errors}
                  onChange={(change) => update(row.id, change)}
                  onRemove={() => setRows(rows.filter((r) => r.id !== row.id))}
                />
              ))}
            </ol>
            <button type="button" className="add" onClick={add}>
              Add a part
            </button>
            <p className="note">Sizes are in millimetres. Tick “Grain” if the part must follow the wood grain.</p>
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
