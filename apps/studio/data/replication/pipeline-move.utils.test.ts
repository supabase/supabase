import { describe, expect, test } from 'vitest'

import { hasMoveStateChanged } from './pipeline-move.utils'

const list = (...states: string[]) => ({
  pipelines: states.map((lifecycle_state, i) => ({ id: String(i + 1), lifecycle_state })),
})

describe('hasMoveStateChanged', () => {
  test('detects a move starting or finishing', () => {
    expect(hasMoveStateChanged(list('ready'), list('moving'))).toBe(true)
    expect(hasMoveStateChanged(list('ready'), list('moved'))).toBe(true)
    expect(hasMoveStateChanged(undefined, list('moving'))).toBe(true)
  })

  test('detects a moving pipeline that left the list or changed state', () => {
    expect(hasMoveStateChanged(list('moving'), { pipelines: [] })).toBe(true)
    expect(hasMoveStateChanged(list('moving'), list('ready'))).toBe(true)
  })

  test('ignores unchanged and unrelated lists', () => {
    expect(hasMoveStateChanged(list('moving'), list('moving'))).toBe(false)
    expect(hasMoveStateChanged(list('moved'), list('moved'))).toBe(false)
    expect(hasMoveStateChanged(list('creating'), list('ready'))).toBe(false)
    expect(hasMoveStateChanged(undefined, list('ready'))).toBe(false)
  })
})
