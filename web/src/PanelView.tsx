import type { Panel, Part, Plan } from './api'
import { letter } from './letter'
import { useTexts } from './texts'

const TONES = 6

interface Props {
  panel: Panel
  placements: Plan['panels'][number]
  parts: Part[]
  title: string
}

/** One panel, drawn to scale: one SVG unit is one millimetre. */
export function PanelView({ panel, placements, parts, title }: Props) {
  const t = useTexts()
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
          const size = `${area.length.toLocaleString(t.lang, { useGrouping: false })} × ${area.width.toLocaleString(t.lang, { useGrouping: false })}`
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
      </svg>
    </figure>
  )
}
