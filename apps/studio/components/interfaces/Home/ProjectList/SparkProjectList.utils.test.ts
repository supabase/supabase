import { describe, expect, it } from 'vitest'

import {
  filterSparkRowsBySearch,
  generateSampleSparkProjects,
  splitProjectsByType,
} from './SparkProjectList.utils'
import type { OrgProject } from '@/data/projects/org-projects-infinite-query'

const project = (ref: string) => ({ ref, name: ref }) as OrgProject

describe('splitProjectsByType', () => {
  it('pulls Spark projects out of the main list so a large fleet does not bury full projects', () => {
    const { standard, spark } = splitProjectsByType(
      [project('a'), project('b'), project('c')],
      (p) => (p.ref === 'b' ? 'spark' : 'standard')
    )
    expect(standard.map((p) => p.ref)).toEqual(['a', 'c'])
    expect(spark.map((p) => p.ref)).toEqual(['b'])
  })

  it('keeps High Availability projects with full projects', () => {
    const { standard } = splitProjectsByType([project('a')], () => 'multigres')
    expect(standard).toHaveLength(1)
  })
})

describe('generateSampleSparkProjects', () => {
  it('produces stable, unique rows so a long list can be tested on every reload', () => {
    const now = Date.parse('2026-12-01T00:00:00Z')
    const first = generateSampleSparkProjects(150, now)
    expect(first).toEqual(generateSampleSparkProjects(150, now))
    expect(new Set(first.map((row) => row.name)).size).toBe(150)
    expect(first.every((row) => row.isSample)).toBe(true)
  })
})

describe('filterSparkRowsBySearch', () => {
  it('matches the same search the server applies to full projects', () => {
    const rows = generateSampleSparkProjects(20)
    const matches = filterSparkRowsBySearch(rows, 'AMBER')
    expect(matches.length).toBeGreaterThan(0)
    expect(matches.every((row) => row.name.includes('amber'))).toBe(true)
  })
})
