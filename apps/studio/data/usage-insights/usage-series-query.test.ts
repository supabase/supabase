import { describe, expect, it } from 'vitest'

import { getNextCursor } from './usage-projects-infinite-query'
import { getUsageFilter } from './usage-series-query'

describe('getUsageFilter', () => {
  it('builds in() lists and keeps only the variant of a catalog sku key', () => {
    expect(
      getUsageFilter({
        meter: 'egress',
        interval: 'day',
        group_by: 'sku',
        project_ids: ['a', 'b'],
        skus: ['egress:cached'],
      })
    ).toEqual({ project_ref: 'in(a,b)', variant: 'in(cached)' })
  })

  it('omits empty filters and caps projects at 50', () => {
    const base = { meter: 'egress', interval: 'day', group_by: 'sku' } as const
    expect(getUsageFilter(base)).toEqual({ project_ref: undefined, variant: undefined })
    const ids = Array.from({ length: 60 }, (_, idx) => `p${idx}`)
    expect(getUsageFilter({ ...base, project_ids: ids }).project_ref?.split(',')).toHaveLength(50)
  })
})

describe('getNextCursor', () => {
  it('reads the cursor from the next link', () => {
    expect(getNextCursor('/v2/organizations/x/projects?page[size]=50&page[after]=abc')).toBe('abc')
    expect(getNextCursor(null)).toBeUndefined()
  })
})
