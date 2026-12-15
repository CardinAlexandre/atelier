export interface Panel {
  length: number
  width: number
}

export interface Part {
  name: string
  length: number
  width: number
  quantity: number
  canRotate: boolean
}

export interface Area {
  x: number
  y: number
  length: number
  width: number
}

/** Cuts made in a row on one piece: along the panel (rip) or across it. */
export interface CutStep {
  piece: Area
  kind: 'rip' | 'crosscut'
  cuts: { size: number; isOffcut: boolean }[]
}

export interface CutPanel {
  /** `part` is the position of the part in the request. */
  placements: { part: number; area: Area }[]
  steps: CutStep[]
}

export interface Plan {
  panels: CutPanel[]
  wasteRate: number
  largestOffcut: Area | null
}

export type PlanResult = { plan: Plan } | { errors: Record<string, string[]> }

export async function fetchPlan(
  request: { panel: Panel; kerf: number; trim: number; parts: Part[] },
  signal: AbortSignal,
): Promise<PlanResult> {
  const response = await fetch('/api/plans', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  })
  if (response.ok) return { plan: await response.json() }
  if (response.status === 400) return { errors: (await response.json()).errors ?? {} }
  throw new Error(`Unexpected status ${response.status}`)
}
