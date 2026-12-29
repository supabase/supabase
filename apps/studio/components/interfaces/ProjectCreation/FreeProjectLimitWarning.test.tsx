import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { FreeProjectLimitWarning } from './FreeProjectLimitWarning'
import { customRender } from '@/tests/lib/custom-render'

const mocks = vi.hoisted(() => ({
  flagValue: undefined as string | false | undefined,
  hasFlagsForSignedInUser: true,
  hasAcceptedAnalytics: true,
  track: vi.fn(),
}))

vi.mock('@/lib/telemetry/track', () => ({ useTrack: () => mocks.track }))

vi.mock('@/hooks/ui/useFlag', () => ({ usePHFlag: () => mocks.flagValue }))

vi.mock(import('common'), async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useFeatureFlags: () => ({
      ...actual.useFeatureFlags(),
      hasFlagsForSignedInUser: mocks.hasFlagsForSignedInUser,
    }),
    useConsentState: () => ({
      ...actual.useConsentState(),
      hasAccepted: mocks.hasAcceptedAnalytics,
    }),
  }
})

vi.mock('@/components/ui/UpgradePlanButton', () => ({
  UpgradePlanButton: ({ source }: { source: string }) => <div>Upgrade via {source}</div>,
}))

vi.mock('@/data/organizations/organization-members-query', () => ({
  useOrganizationMembersQuery: () => ({ data: [] }),
}))

const MEMBERS = [
  {
    free_project_limit: 2,
    primary_email: 'member@example.com',
    username: 'member-1',
    free_plan_organizations: [],
  },
]

const CONTROL_TITLE = 'Unable to create project under Free Plan organization'

const renderWarning = () => customRender(<FreeProjectLimitWarning membersExceededLimit={MEMBERS} />)

describe('FreeProjectLimitWarning', () => {
  beforeEach(() => {
    mocks.flagValue = undefined
    mocks.hasFlagsForSignedInUser = true
    mocks.hasAcceptedAnalytics = true
    mocks.track.mockClear()
  })

  it.each([
    { variant: 'control', text: CONTROL_TITLE },
    {
      variant: 'previous',
      text: 'The organization has members who have exceeded their free project limits',
    },
    { variant: 'upgrade_first', text: 'Or stay on the Free Plan' },
    { variant: 'equal_choices', text: 'Choose how to continue:' },
  ])('shows the $variant warning and tracks one exposure', ({ variant, text }) => {
    mocks.flagValue = variant

    const { rerender } = renderWarning()
    rerender(<FreeProjectLimitWarning membersExceededLimit={MEMBERS} />)

    expect(screen.getByText(text)).toBeInTheDocument()
    expect(screen.getByText(/Limit: 2 free projects/)).toBeInTheDocument()
    expect(screen.getByText('Upgrade via freeProjectLimitWarning')).toBeInTheDocument()
    expect(mocks.track).toHaveBeenCalledTimes(1)
    expect(mocks.track).toHaveBeenCalledWith('free_project_limit_warning_experiment_exposed', {
      variant,
    })
  })

  it.each<string | false | undefined>([undefined, false, 'unknown_variant'])(
    'shows the control warning without an exposure when the flag is %s',
    (flagValue) => {
      mocks.flagValue = flagValue

      renderWarning()

      expect(screen.getByText(CONTROL_TITLE)).toBeInTheDocument()
      expect(mocks.track).not.toHaveBeenCalled()
    }
  )

  it('renders nothing until flags are loaded for the signed-in user', () => {
    mocks.flagValue = 'upgrade_first'
    mocks.hasFlagsForSignedInUser = false

    const { container } = renderWarning()

    expect(container).toBeEmptyDOMElement()
    expect(mocks.track).not.toHaveBeenCalled()
  })

  it('keeps the first variant when the flag changes after mount', () => {
    mocks.flagValue = 'upgrade_first'

    const { rerender } = renderWarning()
    mocks.flagValue = 'previous'
    rerender(<FreeProjectLimitWarning membersExceededLimit={MEMBERS} />)

    expect(screen.getByText('Or stay on the Free Plan')).toBeInTheDocument()
    expect(mocks.track).toHaveBeenCalledTimes(1)
  })

  it('shows the variant without an exposure until analytics consent is given', () => {
    mocks.flagValue = 'equal_choices'
    mocks.hasAcceptedAnalytics = false

    const { rerender } = renderWarning()

    expect(screen.getByText('Choose how to continue:')).toBeInTheDocument()
    expect(mocks.track).not.toHaveBeenCalled()

    mocks.hasAcceptedAnalytics = true
    rerender(<FreeProjectLimitWarning membersExceededLimit={MEMBERS} />)

    expect(mocks.track).toHaveBeenCalledTimes(1)
  })
})
