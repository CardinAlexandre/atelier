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

export interface Plan {
  /** For each panel, where to cut each part. `part` is its position in the request. */
  panels: { part: number; area: Area }[][]
  wasteRate: number
  largestOffcut: Area | null
}

export type PlanResult = { plan: Plan } | { errors: Record<string, string[]> }

export async function fetchPlan(
  request: { panel: Panel; kerf: number; parts: Part[] },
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
