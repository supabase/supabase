import type { OrgProject } from '@/data/projects/org-projects-infinite-query'
import type { ProjectTypeId } from '@/lib/project-types/project-types'

export const PROJECT_TYPE_FILTER_VALUES = ['all', 'standard', 'spark'] as const
export type ProjectTypeFilter = (typeof PROJECT_TYPE_FILTER_VALUES)[number]

export interface SparkProjectRow {
  ref: string
  name: string
  status: string
  region: string
  insertedAt: string
  /** Placeholder rows for testing a long list; they don't open */
  isSample: boolean
}

export function splitProjectsByType(
  projects: OrgProject[],
  getTypeId: (project: OrgProject) => ProjectTypeId
) {
  const standard: OrgProject[] = []
  const spark: OrgProject[] = []
  for (const project of projects) {
    if (getTypeId(project) === 'spark') spark.push(project)
    else standard.push(project)
  }
  return { standard, spark }
}

const SAMPLE_ADJECTIVES = ['quiet', 'rapid', 'amber', 'lunar', 'tidy', 'brisk', 'mellow', 'nimble']
const SAMPLE_NOUNS = ['notes', 'tracker', 'poll', 'waitlist', 'recipes', 'habits', 'quiz', 'board']
const SAMPLE_REGIONS = ['us-east-1', 'eu-west-2', 'ap-southeast-1', 'us-west-1']
const DAY_MS = 24 * 60 * 60 * 1000

/** Deterministic placeholder Spark projects, so a long list looks the same on every load */
export function generateSampleSparkProjects(count: number, now = Date.now()): SparkProjectRow[] {
  return Array.from({ length: count }, (_, index) => {
    const adjective = SAMPLE_ADJECTIVES[index % SAMPLE_ADJECTIVES.length]
    const noun = SAMPLE_NOUNS[Math.floor(index / SAMPLE_ADJECTIVES.length) % SAMPLE_NOUNS.length]
    const round = Math.floor(index / (SAMPLE_ADJECTIVES.length * SAMPLE_NOUNS.length))
    return {
      ref: `sample-spark-${index}`,
      name: round === 0 ? `${adjective}-${noun}` : `${adjective}-${noun}-${round + 1}`,
      status: index % 9 === 4 ? 'INACTIVE' : 'ACTIVE_HEALTHY',
      region: SAMPLE_REGIONS[index % SAMPLE_REGIONS.length],
      insertedAt: new Date(now - (index * 7 + 1) * DAY_MS * 0.37).toISOString(),
      isSample: true,
    }
  })
}

export function toSparkProjectRow(project: OrgProject): SparkProjectRow {
  return {
    ref: project.ref,
    name: project.name,
    status: project.status,
    region: project.region,
    insertedAt: project.inserted_at,
    isSample: false,
  }
}

export function filterSparkRowsBySearch(rows: SparkProjectRow[], search: string) {
  const query = search.trim().toLowerCase()
  if (query.length === 0) return rows
  return rows.filter(
    (row) => row.name.toLowerCase().includes(query) || row.ref.toLowerCase().includes(query)
  )
}
