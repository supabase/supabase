import { describe, expect, test } from 'vitest'

import { formatEstimatedCount } from './Pagination.utils'

describe('formatEstimatedCount', () => {
  test.each([
    [0, '0'],
    [999, '999'],
    [1_000, '1.0K'],
    [1530, '1.5K'],
    [153122, '153.1K'],
    [1531021, '1.5M'],
    [15310212, '15.3M'],
    [1531021211, '1.5B'],
    [1531021211232, '1.5T'],
    // Maxes out at trillions
    [999_950_000_000_000, '1000.0T'],
    [1531021211232222, '1531.0T'],
  ])('formats %d as %s', (count, expected) => {
    expect(formatEstimatedCount(count)).toBe(expected)
  })

  test.each([
    [999_949, '999.9K'],
    [999_950, '1.0M'],
    [999_999, '1.0M'],
    [1_000_000, '1.0M'],
    [999_950_000, '1.0B'],
    [999_950_000_000, '1.0T'],
  ])('uses the next suffix when rounding %d would reach 1000', (count, expected) => {
    expect(formatEstimatedCount(count)).toBe(expected)
  })
})
