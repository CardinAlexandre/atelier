import { useEffect, useRef } from 'react'
import type { CutStep } from './api'
import { useTexts } from './texts'

interface Props {
  steps: CutStep[]
  trim: number
  selected: number | null
  onSelect: (step: number | null) => void
  format: (size: number) => string
  open: boolean
}

/** Writes 300, 300, 280 as "2 × 300, 280". */
function summarize(cuts: CutStep['cuts'], format: Props['format'], offcut: string) {
  const groups: { label: string; count: number }[] = []
  for (const { size, isOffcut } of cuts) {
    const label = isOffcut ? `${format(size)} (${offcut})` : format(size)
    const last = groups.at(-1)
    if (last?.label === label) last.count++
    else groups.push({ label, count: 1 })
  }
  return groups.map(({ label, count }) => (count > 1 ? `${count} × ${label}` : label)).join(', ')
}

export function CutList({ steps, trim, selected, onSelect, format, open }: Props) {
  const t = useTexts()
  const details = useRef<HTMLDetailsElement>(null)

  // On paper, every step must be visible, even if the list is closed on screen
  useEffect(() => {
    let wasOpen = open
    const before = () => {
      wasOpen = details.current!.open
      details.current!.open = true
    }
    const after = () => {
      details.current!.open = wasOpen
    }
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    return () => {
      window.removeEventListener('beforeprint', before)
      window.removeEventListener('afterprint', after)
    }
  }, [open])

  return (
    <details ref={details} className="cuts" open={open}>
      <summary>{t.cutsTitle(steps.length + (trim > 0 ? 1 : 0))}</summary>
      <ol>
        {trim > 0 && <li className="cuts__trim">{t.trimStep(format(trim))}</li>}
        {steps.map((step, index) => (
          <li key={index}>
            <button
              type="button"
              aria-pressed={selected === index}
              onClick={() => onSelect(selected === index ? null : index)}
            >
              <b>{t[step.kind]}</b>{' '}
              <span>
                {format(step.piece.length)} × {format(step.piece.width)}
              </span>{' '}
              → {summarize(step.cuts, format, t.offcut)}
            </button>
          </li>
        ))}
      </ol>
    </details>
  )
}
