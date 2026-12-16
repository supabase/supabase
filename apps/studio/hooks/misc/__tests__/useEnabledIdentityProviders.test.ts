// @vitest-environment jsdom
import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useEnabledIdentityProviders } from '../useEnabledIdentityProviders'
import {
  CHATGPT_IDENTITY_PROVIDER,
  CLAUDE_IDENTITY_PROVIDER,
  GITHUB_IDENTITY_PROVIDER,
} from '@/lib/external-identity-providers'

const mockIsFeatureEnabled = vi.hoisted(() => vi.fn())
const mockUseLocalStorageQuery = vi.hoisted(() => vi.fn())
const mockUseFlag = vi.hoisted(() => vi.fn())

vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  useFlag: mockUseFlag,
}))

vi.mock('../useIsFeatureEnabled', () => ({
  useIsFeatureEnabled: mockIsFeatureEnabled,
}))

vi.mock('../useLocalStorage', () => ({
  useLocalStorageQuery: mockUseLocalStorageQuery,
}))

function mockFeatures({
  github = false,
  chatgpt = true,
  claude = true,
}: {
  github?: boolean
  chatgpt?: boolean
  claude?: boolean
}) {
  mockIsFeatureEnabled.mockReturnValue({
    dashboardAuthSignInWithGithub: github,
    dashboardAuthSignInWithChatgpt: chatgpt,
    dashboardAuthSignInWithClaude: claude,
  })
}

describe('useEnabledIdentityProviders', () => {
  beforeEach(() => {
    mockUseLocalStorageQuery.mockReturnValue([false, vi.fn()])
    mockUseFlag.mockReturnValue(false)
  })

  it.each([
    [{ github: true, chatgpt: true }, [GITHUB_IDENTITY_PROVIDER, CHATGPT_IDENTITY_PROVIDER]],
    [{ github: true, chatgpt: false }, [GITHUB_IDENTITY_PROVIDER]],
    [{ github: false, chatgpt: true }, [CHATGPT_IDENTITY_PROVIDER]],
    [{ github: false, chatgpt: false }, []],
  ])('returns only the providers whose flags are enabled: %o', (flags, expected) => {
    mockFeatures({ ...flags, claude: false })

    const { result } = renderHook(() => useEnabledIdentityProviders())

    expect(result.current).toEqual(expected)
  })

  describe('claude', () => {
    it.each([
      { claude: true, configCat: true, optedIn: false, shown: true },
      { claude: true, configCat: false, optedIn: true, shown: true },
      { claude: true, configCat: false, optedIn: false, shown: false },
      { claude: false, configCat: true, optedIn: true, shown: false },
    ])(
      'requires the feature flag plus either the ConfigCat flag or the localStorage opt-in: %o',
      ({ claude, configCat, optedIn, shown }) => {
        mockFeatures({ chatgpt: false, claude })
        mockUseFlag.mockReturnValue(configCat)
        mockUseLocalStorageQuery.mockReturnValue([optedIn, vi.fn()])

        const { result } = renderHook(() => useEnabledIdentityProviders())

        expect(result.current).toEqual(shown ? [CLAUDE_IDENTITY_PROVIDER] : [])
      }
    )
  })
})
