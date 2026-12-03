import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { PoolingModesModal } from './PoolingModesModal'
import { customRender } from '@/tests/lib/custom-render'

const {
  mockUseDatabaseSelectorStateSnapshot,
  mockUseDatabaseSettingsStateSnapshot,
  mockUseProjectCapability,
  mockUseSupavisorConfigurationQuery,
} = vi.hoisted(() => ({
  mockUseDatabaseSelectorStateSnapshot: vi.fn(),
  mockUseDatabaseSettingsStateSnapshot: vi.fn(),
  mockUseProjectCapability: vi.fn(),
  mockUseSupavisorConfigurationQuery: vi.fn(),
}))

vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  useParams: () => ({ ref: 'ha-project' }),
}))

vi.mock('@/hooks/misc/useProjectType', () => ({
  useProjectCapability: mockUseProjectCapability,
}))

vi.mock('@/data/database/supavisor-configuration-query', () => ({
  useSupavisorConfigurationQuery: mockUseSupavisorConfigurationQuery,
}))

vi.mock('@/state/database-selector', () => ({
  useDatabaseSelectorStateSnapshot: mockUseDatabaseSelectorStateSnapshot,
}))

vi.mock('@/state/database-settings', () => ({
  useDatabaseSettingsStateSnapshot: mockUseDatabaseSettingsStateSnapshot,
}))

const expectEveryQueryCall = (queryMock: ReturnType<typeof vi.fn>, enabled: boolean) => {
  expect(queryMock).toHaveBeenCalled()
  for (const [, options] of queryMock.mock.calls) {
    expect(options).toEqual({ enabled })
  }
}

describe('PoolingModesModal', () => {
  beforeEach(() => {
    mockUseDatabaseSettingsStateSnapshot.mockReturnValue({
      showPoolingModeHelper: true,
      setShowPoolingModeHelper: vi.fn(),
    })
    mockUseDatabaseSelectorStateSnapshot.mockReturnValue({ selectedDatabaseId: 'ha-project' })
    mockUseSupavisorConfigurationQuery.mockReturnValue({ data: undefined })
  })

  it('renders nothing and skips the supavisor query for project types without pooling settings', () => {
    mockUseProjectCapability.mockReturnValue({
      isSupported: false,
      reason: 'Pooling is managed for you',
      isPending: false,
    })

    const { container } = customRender(<PoolingModesModal />)

    expect(container).toBeEmptyDOMElement()
    expectEveryQueryCall(mockUseSupavisorConfigurationQuery, false)
  })

  it('does not fetch supavisor config while the project type is still loading', () => {
    mockUseProjectCapability.mockReturnValue({ isSupported: true, isPending: true })

    customRender(<PoolingModesModal />)

    expectEveryQueryCall(mockUseSupavisorConfigurationQuery, false)
  })

  it('renders the modal and fetches supavisor config for projects with pooling settings', () => {
    mockUseProjectCapability.mockReturnValue({ isSupported: true, isPending: false })

    customRender(<PoolingModesModal />)

    expect(screen.getByText('Which pooling mode should I use?')).toBeInTheDocument()
    expectEveryQueryCall(mockUseSupavisorConfigurationQuery, true)
  })
})
