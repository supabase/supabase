import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { UnsupportedCapabilityNotice } from './UnsupportedCapabilityNotice'
import { customRender } from '@/tests/lib/custom-render'

const { mockOpenUpgradeDialog, mockUseSelectedProjectQuery } = vi.hoisted(() => ({
  mockOpenUpgradeDialog: vi.fn(),
  mockUseSelectedProjectQuery: vi.fn(),
}))

vi.mock('@/state/spark-projects-mock', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/state/spark-projects-mock')>()),
  openUpgradeDialog: mockOpenUpgradeDialog,
}))

// The real project-type adapter resolves the type from this mocked project
vi.mock('@/hooks/misc/useSelectedProject', () => ({
  useSelectedProjectQuery: mockUseSelectedProjectQuery,
}))

describe('UnsupportedCapabilityNotice', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('offers an upgrade when the project type can graduate to one that has the feature', async () => {
    const { sparkProjectsMock } = await import('@/state/spark-projects-mock')
    sparkProjectsMock.sparkRefs = ['spark-ref']
    mockUseSelectedProjectQuery.mockReturnValue({ data: { ref: 'spark-ref' } })

    customRender(<UnsupportedCapabilityNotice capability="networkBans" feature="Network bans" />)

    expect(screen.getByText('Network bans unavailable on Spark projects')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Upgrade project' }))
    expect(mockOpenUpgradeDialog).toHaveBeenCalledWith('spark-ref')

    sparkProjectsMock.sparkRefs = []
  })

  it("doesn't offer an upgrade on High Availability projects, which have nothing to upgrade to", () => {
    mockUseSelectedProjectQuery.mockReturnValue({
      data: { ref: 'ha-ref', high_availability: true },
    })

    customRender(<UnsupportedCapabilityNotice capability="networkBans" feature="Network bans" />)

    expect(
      screen.getByText('Network bans unavailable on High Availability projects')
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Upgrade project' })).not.toBeInTheDocument()
  })

  it('renders nothing when the project supports the feature', () => {
    mockUseSelectedProjectQuery.mockReturnValue({ data: { ref: 'standard-ref' } })

    const { container } = customRender(
      <UnsupportedCapabilityNotice capability="networkBans" feature="Network bans" />
    )

    expect(container).toBeEmptyDOMElement()
  })
})
