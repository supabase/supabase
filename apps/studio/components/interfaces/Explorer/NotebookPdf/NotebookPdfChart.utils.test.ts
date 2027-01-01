import { describe, expect, it } from 'vitest'

import { buildLinearTicks } from './NotebookPdfChart.utils'

describe('buildLinearTicks', () => {
  it('keeps the zero crossing exact when interpolating between decimal bounds', () => {
    expect(buildLinearTicks(-0.9, 0.3)[3]).toBe(0)
  })

  it('preserves nonzero ticks and endpoints close to zero', () => {
    expect(buildLinearTicks(0, 4e-16)[1]).toBe(1e-16)
    expect(buildLinearTicks(-1e-17, 1)[0]).toBe(-1e-17)
    expect(buildLinearTicks(-1, 1e-17)[4]).toBe(1e-17)
  })
})
