import { act } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { projectListSearchSchema } from './ProjectListSort.utils'
import { SEARCH_DEBOUNCE_MS, useProjectListFilters } from './useProjectListFilters'
import { customRenderHook } from '@/tests/lib/custom-render'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

it.each([
  ['zzz', 'Atlas'],
  ['Atlas', 'Nova'],
])('keeps %s cleared while typing %s', async (previous, next) => {
  const { result } = customRenderHook(useProjectListFilters, {
    initialUrl: `/org/acme?search=${previous}&status=ACTIVE_HEALTHY&sort=name_desc`,
    searchValidator: projectListSearchSchema,
  })
  expect(result.current.debouncedSearch).toBe(previous)

  await act(() => result.current.setProjectFilters({ search: null }))
  for (let length = 1; length <= next.length; length++) {
    await act(() => vi.advanceTimersByTimeAsync(length === 1 ? 40 : 80))
    await act(() => result.current.setProjectFilters({ search: next.slice(0, length) }))
    expect(result.current.debouncedSearch).toBe('')
  }

  await act(() => vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS - 1))
  expect(result.current.debouncedSearch).toBe('')
  await act(() => vi.advanceTimersByTimeAsync(1))
  expect(result.current.debouncedSearch).toBe(next)
  expect(result.current.filterStatus).toEqual(['ACTIVE_HEALTHY'])
  expect(result.current.sort).toBe('name_desc')
})

it('cancels a pending search when the field is cleared', async () => {
  const { result } = customRenderHook(useProjectListFilters)
  await act(() => result.current.setProjectFilters({ search: 'Atlas' }))
  await act(() => vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS - 1))
  await act(() => result.current.setProjectFilters({ search: null }))
  await act(() => vi.advanceTimersByTimeAsync(1))
  expect(result.current.debouncedSearch).toBe('')
})
