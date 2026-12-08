import { describe, expect, it } from 'vitest'

import { filterProjectsByType } from './ProjectList.utils'

const projects = [
  { ref: 'a', type: 'standard' as const },
  { ref: 'b', type: 'spark' as const },
  { ref: 'c', type: 'multigres' as const },
]

describe('filterProjectsByType', () => {
  it('shows every project when no type is picked, so shared compute projects sit alongside the rest', () => {
    expect(filterProjectsByType(projects, [], (p) => p.type)).toHaveLength(3)
  })

  it('narrows a long list down to the picked types', () => {
    const result = filterProjectsByType(projects, ['spark', 'multigres'], (p) => p.type)
    expect(result.map((p) => p.ref)).toEqual(['b', 'c'])
  })
})
