import { describe, expect, it } from 'vitest'

import { getProjectStateBanner } from './ProjectStateBanner.utils'

describe('getProjectStateBanner', () => {
  it('shows no banner for a healthy project, so a banner always means something is wrong', () => {
    expect(
      getProjectStateBanner({ status: 'ACTIVE_HEALTHY', isUpgradingToDedicated: false })
    ).toBeUndefined()
  })

  it('shows no banner before the project has loaded', () => {
    expect(
      getProjectStateBanner({ status: undefined, isUpgradingToDedicated: false })
    ).toBeUndefined()
  })

  it('tells the user their project is unavailable while it is being upgraded', () => {
    expect(
      getProjectStateBanner({ status: 'UPGRADING', isUpgradingToDedicated: false })
    ).toMatchObject({
      variant: 'warning',
      title: 'This project is being upgraded',
    })
  })

  it('says the project is offline while it upgrades to Dedicated, whatever its status reports', () => {
    // The project still reports as healthy for the first part of the upgrade.
    expect(
      getProjectStateBanner({ status: 'ACTIVE_HEALTHY', isUpgradingToDedicated: true })
    ).toMatchObject({ variant: 'warning', title: 'Upgrading to Dedicated' })
  })

  it('marks a project that failed to restore as a problem, not as work in progress', () => {
    expect(
      getProjectStateBanner({ status: 'RESTORE_FAILED', isUpgradingToDedicated: false })?.variant
    ).toBe('danger')
  })
})
