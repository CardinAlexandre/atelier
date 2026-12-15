import { useState } from 'react'
import type { CutPanel, CutStep, Panel, Part } from './api'
import { CutList } from './CutList'
import { letter } from './letter'
import { useTexts } from './texts'

const TONES = 6

interface Props {
  panel: Panel
  trim: number
  kerf: number
  cutPanel: CutPanel
  parts: Part[]
  title: string
  /** Shows the order of the cuts from the start. */
  open: boolean
}

/** The lines to saw for a step, each as [x1, y1, x2, y2]. */
function sawLines({ piece, kind, cuts }: CutStep, kerf: number) {
  let position = kind === 'rip' ? piece.y : piece.x
  const end = kind === 'rip' ? piece.y + piece.width : piece.x + piece.length
  const lines: [number, number, number, number][] = []
  for (const { size } of cuts) {
    const line = position + size
    if (line < end) {
      lines.push(
        kind === 'rip' ? [piece.x, line, piece.x + piece.length, line] : [line, piece.y, line, piece.y + piece.width],
      )
    }
    position = line + kerf
  }
  return lines
}

/** One panel, drawn to scale: one SVG unit is one millimetre. */
export function PanelView({ panel, trim, kerf, cutPanel, parts, title, open }: Props) {
  const t = useTexts()
  const { placements, steps } = cutPanel
  const [selected, setSelected] = useState<{ step: number; of: CutPanel } | null>(null)
  // A new plan makes the selection meaningless
  const current = selected?.of === cutPanel ? selected.step : null
  const step = current === null ? null : steps[current]

  const format = (size: number) => size.toLocaleString(t.lang, { useGrouping: false })
  // Keeps the text the same size on screen, whatever the panel
  const unit = Math.max(panel.length, panel.width) / 100

  return (
    <figure className="panel">
      <figcaption>
        {title}
        <span>{t.partCount(placements.length)}</span>
      </figcaption>
      <svg viewBox={`0 0 ${panel.length} ${panel.width}`} role="img" aria-label={`${t.plan}, ${title}`}>
        <defs>
          <pattern id="waste" width={unit} height={unit} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line y2={unit} className="waste__line" strokeWidth={unit / 3} />
          </pattern>
          <pattern id="grain" width={unit * 40} height={unit * 5} patternUnits="userSpaceOnUse">
            <path
              d="M0 1q10 1 20 0t20 0M0 3.2q10-.8 20 0t20 0"
              transform={`scale(${unit})`}
              className="grain"
              strokeWidth={0.12}
            />
          </pattern>
        </defs>
        <rect width={panel.length} height={panel.width} className="waste" />
        <rect width={panel.length} height={panel.width} fill="url(#waste)" />
        {placements.map(({ part, area }, index) => {
          const { name } = parts[part]
          const size = `${format(area.length)} × ${format(area.width)}`
          const showSize = area.length > unit * 13 && area.width > unit * 7
          return (
            <g key={index} className={`part tone-${part % TONES}`}>
              <title>{`${letter(part)} ${name}: ${size} mm`}</title>
              <rect x={area.x} y={area.y} width={area.length} height={area.width} />
              <rect x={area.x} y={area.y} width={area.length} height={area.width} style={{ fill: 'url(#grain)' }} />
              <text
                x={area.x + area.length / 2}
                y={area.y + area.width / 2 - (showSize ? unit * 1.2 : 0)}
                fontSize={Math.min(unit * 3.2, area.length * 0.6, area.width * 0.8)}
                className="part__letter"
              >
                {letter(part)}
              </text>
              {showSize && (
                <text
                  x={area.x + area.length / 2}
                  y={area.y + area.width / 2 + unit * 1.8}
                  fontSize={unit * 1.7}
                  className="part__size"
                >
                  {size}
                </text>
              )}
            </g>
          )
        })}
        {step && (
          <g className="step">
            <path
              className="step__shade"
              fillRule="evenodd"
              d={`M0 0H${panel.length}V${panel.width}H0ZM${step.piece.x} ${step.piece.y}h${step.piece.length}v${step.piece.width}h${-step.piece.length}Z`}
            />
            {sawLines(step, kerf).map(([x1, y1, x2, y2]) => (
              <line key={`${x1} ${y1}`} {...{ x1, y1, x2, y2 }} />
            ))}
          </g>
        )}
      </svg>
      <CutList
        steps={steps}
        trim={trim}
        selected={current}
        onSelect={(index) => setSelected(index === null ? null : { step: index, of: cutPanel })}
        format={format}
        open={open}
      />
    </figure>
  )
}
