// @vitest-environment jsdom
import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useSiwclaudeQueryParamOptIn } from '../useSiwclaudeQueryParamOptIn'

const mockUseParams = vi.hoisted(() => vi.fn())
const mockSetValue = vi.hoisted(() => vi.fn())

vi.mock('common', async (importOriginal) => {
  const actual = await importOriginal<typeof import('common')>()
  return { ...actual, useParams: mockUseParams }
})

vi.mock('../useLocalStorage', () => ({
  useLocalStorageQuery: () => [false, mockSetValue],
}))

describe('useSiwclaudeQueryParamOptIn', () => {
  beforeEach(() => {
    mockSetValue.mockClear()
  })

  it('enables the flag when siwclaude-enabled=1 is present', () => {
    mockUseParams.mockReturnValue({ siwclaudeEnabled: '1' })

    renderHook(() => useSiwclaudeQueryParamOptIn())

    expect(mockSetValue).toHaveBeenCalledWith(true)
  })

  it.each([undefined, '0', 'true', ''])('does nothing for %j', (value) => {
    mockUseParams.mockReturnValue({ siwclaudeEnabled: value })

    renderHook(() => useSiwclaudeQueryParamOptIn())

    expect(mockSetValue).not.toHaveBeenCalled()
  })
})
