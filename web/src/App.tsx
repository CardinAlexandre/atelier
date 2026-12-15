import { useEffect, useMemo, useState } from 'react'
import { fetchPlan, type Panel, type Part, type PlanResult } from './api'
import { NumberField } from './NumberField'
import { PanelView } from './PanelView'
import { PartRow } from './PartRow'
import { texts, TextsContext } from './texts'
import { useLang } from './useLang'
import { useTheme } from './useTheme'

type Row = Part & { id: number }

// Two bookcases, one with doors, to show a result right away
const EXAMPLE: Omit<Row, 'name'>[] = [
  { id: 1, length: 1200, width: 300, quantity: 4, canRotate: false },
  { id: 2, length: 764, width: 280, quantity: 8, canRotate: false },
  { id: 3, length: 800, width: 300, quantity: 4, canRotate: false },
  { id: 4, length: 700, width: 397, quantity: 2, canRotate: false },
  { id: 5, length: 380, width: 260, quantity: 4, canRotate: true },
]

export default function App() {
  const { theme, toggle: toggleTheme } = useTheme()
  const { lang, toggle: toggleLang } = useLang()
  const t = texts[lang]
  const [panel, setPanel] = useState<Panel>({ length: 2500, width: 1250 })
  const [kerf, setKerf] = useState(3.2)
  const [trim, setTrim] = useState(10)
  // Until the list is edited, the example follows the language
  const [edited, setRows] = useState<Row[] | null>(null)
  const rows = useMemo(() => edited ?? EXAMPLE.map((row, i) => ({ ...row, name: t.example[i] })), [edited, t])
  // The plan is kept with the request it answers: the form may already have changed
  const [shown, setShown] = useState<{ panel: Panel; kerf: number; trim: number; parts: Part[]; result: PlanResult } | null>(null)
  const [offline, setOffline] = useState(false)

  const incomplete = [
    panel.length,
    panel.width,
    kerf,
    trim,
    ...rows.flatMap((r) => [r.length, r.width, r.quantity]),
  ].some(Number.isNaN)

  useEffect(() => {
    if (incomplete) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const result = await fetchPlan({ panel, kerf, trim, parts: rows }, controller.signal)
        setShown({ panel, kerf, trim, parts: rows, result })
        setOffline(false)
      } catch {
        if (!controller.signal.aborted) setOffline(true)
      }
    }, 250)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [panel, kerf, trim, rows, incomplete])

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
    <TextsContext value={t}>
      <header>
        <div className="wrap">
          <h1>Atelier</h1>
          <p>{t.tagline}</p>
          <div className="settings">
            <button type="button" lang={lang === 'fr' ? 'en' : 'fr'} onClick={toggleLang}>
              {t.otherLang}
            </button>
            <button type="button" onClick={toggleTheme}>
              {theme === 'dark' ? t.lightTheme : t.darkTheme}
            </button>
          </div>
        </div>
      </header>

      <main className="wrap">
        <form onSubmit={(event) => event.preventDefault()}>
          <fieldset>
            <legend>{t.panel}</legend>
            <div className="fields">
              <NumberField
                label={`${t.length} (mm)`}
                value={panel.length}
                invalid={!!errors.panel}
                onChange={(length) => setPanel({ ...panel, length })}
              />
              <NumberField
                label={`${t.width} (mm)`}
                value={panel.width}
                invalid={!!errors.panel}
                onChange={(width) => setPanel({ ...panel, width })}
              />
              <NumberField
                label={`${t.blade} (mm)`}
                value={kerf}
                min={0}
                step={0.1}
                invalid={!!errors.kerf}
                onChange={setKerf}
              />
              <NumberField label={`${t.trim} (mm)`} value={trim} min={0} invalid={!!errors.trim} onChange={setTrim} />
            </div>
            <p className="note">{t.panelNote}</p>
          </fieldset>

          <fieldset>
            <legend>{t.parts}</legend>
            <div className="parts__head" aria-hidden="true">
              <span>{t.name}</span>
              <span>{t.length}</span>
              <span>{t.width}</span>
              <span>{t.quantity}</span>
              <span>{t.grain}</span>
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
            <button type="button" className="button add" onClick={add}>
              {t.add}
            </button>
            <p className="note">{t.formNote}</p>
          </fieldset>
        </form>

        <section aria-label={t.plan}>
          <div role="status">
            {offline && <p className="error">{t.offline}</p>}
            {incomplete && <p className="error">{t.incomplete}</p>}
            {(['panel', 'kerf', 'trim', 'parts'] as const).map(
              (key) =>
                errors[key] && (
                  <p key={key} className="error">
                    {t.errors[key]}
                  </p>
                ),
            )}
            {plan && (
              <dl className="summary">
                <div>
                  <dt>{t.panels}</dt>
                  <dd>{plan.panels.length}</dd>
                </div>
                <div>
                  <dt>{t.waste}</dt>
                  <dd>{plan.wasteRate.toLocaleString(lang, { style: 'percent' })}</dd>
                </div>
                {plan.largestOffcut && (
                  <div>
                    <dt>{t.largestOffcut}</dt>
                    <dd>
                      {Math.floor(plan.largestOffcut.length)} × {Math.floor(plan.largestOffcut.width)} mm
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </div>
          {plan && plan.panels.length > 0 && (
            <button type="button" className="button print" onClick={() => window.print()}>
              {t.print}
            </button>
          )}
          {plan?.panels.map((cutPanel, index) => (
            <PanelView
              key={index}
              title={t.panelTitle(index + 1)}
              panel={shown!.panel}
              parts={shown!.parts}
              kerf={shown!.kerf}
              trim={shown!.trim}
              cutPanel={cutPanel}
              open={index === 0}
            />
          ))}
          {plan && plan.panels.length > 0 && <p className="note">{t.planNote}</p>}
        </section>
      </main>
    </TextsContext>
  )
}
