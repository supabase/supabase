import { fireEvent, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { PauseProjectButton } from './PauseProjectButton'
import { customRender } from '@/tests/lib/custom-render'

const {
  mockUseAsyncCheckPermissions,
  mockUseCheckEntitlements,
  mockUseSelectedOrganizationQuery,
  mockUseSelectedProjectQuery,
} = vi.hoisted(() => ({
  mockUseAsyncCheckPermissions: vi.fn(),
  mockUseCheckEntitlements: vi.fn(),
  mockUseSelectedOrganizationQuery: vi.fn(),
  mockUseSelectedProjectQuery: vi.fn(),
}))

vi.mock('@/hooks/misc/useCheckEntitlements', () => ({
  useCheckEntitlements: mockUseCheckEntitlements,
}))

vi.mock('@/hooks/misc/useCheckPermissionsV2', () => ({
  useAsyncCheckPermissionsV2: mockUseAsyncCheckPermissions,
  FGA_PERMISSIONS: { PROJECT: { ADMIN_WRITE: 'project_admin_write' } },
}))

vi.mock('@/hooks/misc/useSelectedOrganization', () => ({
  useSelectedOrganizationQuery: mockUseSelectedOrganizationQuery,
}))

// The real project-type adapter reads `high_availability` from this mocked project
vi.mock('@/hooks/misc/useSelectedProject', () => ({
  useIsProjectActive: () => true,
  useSelectedProjectQuery: mockUseSelectedProjectQuery,
}))

describe('PauseProjectButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseAsyncCheckPermissions.mockReturnValue({ can: true })
    mockUseCheckEntitlements.mockReturnValue({ hasAccess: true })
    mockUseSelectedOrganizationQuery.mockReturnValue({ data: { plan: { id: 'free' } } })
    mockUseSelectedProjectQuery.mockReturnValue({
      data: { ref: 'default', status: 'ACTIVE_HEALTHY' },
    })
  })

  it('enables pausing for an active project that is not High Availability', () => {
    customRender(<PauseProjectButton />)

    expect(screen.getByRole('button', { name: 'Pause project' })).toBeEnabled()
  })

  it('disables pausing with a tooltip on High Availability projects', async () => {
    mockUseSelectedProjectQuery.mockReturnValue({
      data: { ref: 'default', status: 'ACTIVE_HEALTHY', high_availability: true },
    })
    customRender(<PauseProjectButton />)

    const button = screen.getByRole('button', { name: 'Pause project' })
    expect(button).toBeAriaDisabled()

    // aria-disabled keeps the button focusable; Radix opens the tooltip on focus without the
    // hover delay
    fireEvent.focus(button)
    expect(
      await screen.findAllByText('Pausing is unavailable on High Availability projects')
    ).not.toHaveLength(0)
  })
})
