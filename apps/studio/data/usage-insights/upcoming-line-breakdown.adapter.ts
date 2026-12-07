import type {
  MeterBreakdown,
  UpcomingBreakdownDay,
  UpcomingLineBreakdown,
} from './usage-insights.types'

const DAY_MS = 24 * 60 * 60 * 1000

function getLastActualEnd(days: UpcomingBreakdownDay[], periodStart: string) {
  const last = days.findLast((day) => day.actual !== null)
  return last ? new Date(Date.parse(last.t) + DAY_MS).toISOString() : periodStart
}

/**
 * The upcoming invoice's breakdown of a line, built from the meter's usage over the period. The
 * usage API reads actual usage only, so there's no projected path or per-project projection, and
 * costs are left at zero for the caller to fill in from the line's pricing.
 */
export function toUpcomingLineBreakdown(
  breakdown: MeterBreakdown,
  { lineId, periodStart, periodEnd }: { lineId: string; periodStart: string; periodEnd: string }
): UpcomingLineBreakdown {
  const byDate = new Map(breakdown.days.map((day) => [day.date, day]))
  const days: UpcomingBreakdownDay[] = []

  for (let t = Date.parse(periodStart); t < Date.parse(periodEnd); t += DAY_MS) {
    const iso = new Date(t).toISOString()
    const day = byDate.get(iso.slice(0, 10))
    // Days after the watermark have no usage yet
    days.push({
      t: iso,
      actual: day ? { usage: day.cumulative_usage, cost: 0 } : null,
      projected: null,
    })
  }

  return {
    line_id: lineId,
    data_through: getLastActualEnd(days, periodStart),
    days,
    projects: breakdown.projects.map((project) => ({
      ref: project.ref,
      name: project.name,
      parent: project.parent,
      so_far: { usage: project.usage, cost: 0 },
      projected: null,
    })),
    others: breakdown.others && {
      count: breakdown.others.count,
      so_far: { usage: breakdown.others.usage, cost: 0 },
      projected: null,
    },
  }
}
