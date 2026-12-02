import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LOCAL_STORAGE_KEYS } from 'common'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ComputeServices } from './ComputeServices'
import {
  COMPUTE_MOCK_PROJECTS,
  COMPUTE_PROFILE_CONTEXT,
  mockOrgProjectsForCompute,
} from '@/components/interfaces/Compute/Compute.fixtures'
import type { OrgSubscription } from '@/data/subscriptions/types'
import { customRender } from '@/tests/lib/custom-render'

/** Only `plan` is read by this section; the rest of the subscription is irrelevant here. */
const PLAN_NAMES: Record<string, string> = {
  free: 'Free',
  pro: 'Pro',
  team: 'Team',
  enterprise: 'Enterprise',
}

const subscriptionOnPlan = (id: string, isUsageBillingEnabled = false) =>
  ({
    plan: { id, name: PLAN_NAMES[id] },
    usage_billing_enabled: isUsageBillingEnabled,
  }) as unknown as OrgSubscription

const renderOnPlan = (id: string, props: { isUsageBillingEnabled?: boolean } = {}) =>
  customRender(
    <ComputeServices
      orgSlug="acme"
      subscription={subscriptionOnPlan(id, props.isUsageBillingEnabled)}
    />,
    { profileContext: COMPUTE_PROFILE_CONTEXT }
  )

const openDetails = async () => {
  await userEvent.click(await screen.findByRole('button', { name: /How this is calculated/ }))
}

const setComputeLimitsMode = (mode: 'alpha' | 'plans') => {
  vi.stubEnv('NEXT_PUBLIC_ENVIRONMENT', 'local')
  localStorage.setItem(LOCAL_STORAGE_KEYS.COMPUTE_LIMITS_MODE, JSON.stringify(mode))
}

afterEach(() => {
  vi.unstubAllEnvs()
  localStorage.removeItem(LOCAL_STORAGE_KEYS.COMPUTE_LIMITS_MODE)
})

describe('ComputeServices', () => {
  beforeEach(() => {
    mockOrgProjectsForCompute()
    setComputeLimitsMode('plans')
  })

  it('meters vCPU and memory, each against its own allowance', async () => {
    renderOnPlan('pro')

    expect(await screen.findByText('Compute usage')).toBeInTheDocument()
    // The RFC's 500 minutes per cycle, read in vCPU-hours, and the memory that base size has.
    expect(await screen.findByText(/of 8\.3 vCPU-hrs used/)).toBeInTheDocument()
    expect(await screen.findByText(/of 16\.7 GB-hrs used/)).toBeInTheDocument()
  })

  it('keeps the arithmetic behind "How this is calculated", closed by default', async () => {
    renderOnPlan('pro')

    await screen.findByText('Compute usage')
    expect(screen.queryByText('Counted as')).not.toBeInTheDocument()

    await openDetails()

    expect(await screen.findByText('Included in Pro Plan')).toBeInTheDocument()
    expect(screen.getByText('8.3 vCPU-hrs · 16.7 GB-hrs')).toBeInTheDocument()
    expect(screen.getByText('Used in period')).toBeInTheDocument()
    expect(screen.getByText('Runtime in period')).toBeInTheDocument()
    // Runtime bridged to vCPU-hours by what instances actually averaged, not by their size.
    expect(screen.getByText('Counted as')).toBeInTheDocument()
    expect(screen.getByText(/× \d+\.\d\d vCPU average/)).toBeInTheDocument()
  })

  it('says when instances resume, and how to change that, when the spend cap is on', async () => {
    // Every plan includes the same 500 minutes, and the stand-in org runs well past it.
    renderOnPlan('free')

    expect(await screen.findByText('Over your included amount')).toHaveClass('text-destructive')
    expect(screen.getByText(/^You're .+ over\.$/)).toBeInTheDocument()
    expect(screen.getByText(/Instances won't resume until/)).toBeInTheDocument()

    const link = screen.getByRole('link', { name: 'Turn off spend cap' })
    expect(link.getAttribute('href')).toMatch(/\/org\/acme\/billing\?panel=costControl/)
    expect(screen.queryByText(/Estimated overage so far/)).not.toBeInTheDocument()
  })

  it('estimates the overage, and opens the breakdown on request, when the spend cap is off', async () => {
    renderOnPlan('pro', { isUsageBillingEnabled: true })

    expect(await screen.findByText('Over your included amount')).toHaveClass('text-warning')
    expect(screen.getByText(/^Estimated overage so far: \$\d+\.\d\d\.$/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Turn off spend cap' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'View breakdown' }))

    expect(await screen.findByText('Estimated overage')).toBeInTheDocument()
    expect(screen.getByText('Compute over quota')).toBeInTheDocument()
    // Each line states the rate it applied rather than leaving the reader to infer it.
    expect(screen.getByText(/vCPU-hrs × \$0\.\d\d/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See pricing' })).toHaveAttribute(
      'href',
      'https://supabase.com/pricing'
    )
  })

  it('drops the status and the action outside the current billing cycle', async () => {
    customRender(
      <ComputeServices
        orgSlug="acme"
        subscription={subscriptionOnPlan('pro')}
        currentBillingCycleSelected={false}
      />,
      { profileContext: COMPUTE_PROFILE_CONTEXT }
    )

    expect(await screen.findByText(/of 8\.3 vCPU-hrs used/)).toBeInTheDocument()
    expect(screen.queryByText('Over your included amount')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Turn off spend cap' })).not.toBeInTheDocument()
  })

  it('splits running hours into active, waiting and idle, since idle time bills too', async () => {
    renderOnPlan('pro')

    expect(await screen.findByText('Running hours per day')).toBeInTheDocument()
    expect(screen.getByText(/Idle hours bill like active ones/)).toBeInTheDocument()
    expect(screen.getByText('Idle share')).toBeInTheDocument()
    // The total row and the project table column both read in average vCPU.
    expect(screen.getAllByText('Avg vCPU')).toHaveLength(2)
  })

  it('reads in consumption, with no reserved figure or active-CPU share', async () => {
    renderOnPlan('pro')

    await screen.findByText('Compute usage')
    await openDetails()

    expect(screen.queryByText(/Active CPU/)).not.toBeInTheDocument()
    expect(screen.queryByText(/reserved/i)).not.toBeInTheDocument()
  })

  it('renders running hours by size as labelled meters', async () => {
    renderOnPlan('pro')

    await screen.findByText('Running hours by size')
    expect(await screen.findByText('4 GB · 2 vCPU')).toBeInTheDocument()
    expect(await screen.findByText('2 GB · 1 vCPU')).toBeInTheDocument()
  })

  it('lists projects with their share of org usage', async () => {
    renderOnPlan('pro')

    // Mock figures are draped over the organization's real projects, so the table names
    // the projects the reader actually has.
    for (const project of COMPUTE_MOCK_PROJECTS) {
      expect(await screen.findByText(project.name)).toBeInTheDocument()
    }
    expect(await screen.findByText('Projects with usage')).toBeInTheDocument()
    expect(await screen.findAllByText(/1 compute · \d+ instances?/)).not.toHaveLength(0)
    await waitFor(() => {
      expect(screen.getByText('Projects with usage')).toBeInTheDocument()
    })
  })

  it('states the unit in the header and not again on every row', async () => {
    renderOnPlan('pro')

    const header = await screen.findByText('vCPU-hrs')
    const table = header.closest('div')?.parentElement
    expect(table).not.toBeNull()

    // One "vCPU-hrs" in the whole table: the column header's.
    expect(within(table!).getAllByText(/vCPU-hrs/)).toHaveLength(1)
  })

  it('ranks projects by the figures alone, with no bar to read as progress', async () => {
    renderOnPlan('pro')

    await screen.findByText('Usage by project')
    expect(
      screen.queryByRole('img', { name: /% of the organization's vCPU-hours/ })
    ).not.toBeInTheDocument()
  })

  it('narrows to a single project and hides the org allowance', async () => {
    customRender(
      <ComputeServices
        orgSlug="acme"
        projectRef="webhooks"
        subscription={subscriptionOnPlan('pro')}
      />,
      { profileContext: COMPUTE_PROFILE_CONTEXT }
    )

    expect(await screen.findByText('Webhook relay')).toBeInTheDocument()
    expect(screen.queryByText('Production API')).not.toBeInTheDocument()
    expect(screen.queryByText('Compute usage')).not.toBeInTheDocument()
  })

  it('states that Compute is in alpha and nothing is billed', async () => {
    renderOnPlan('pro')

    expect(
      await screen.findByText(/Compute is in alpha and these figures are estimates/)
    ).toBeInTheDocument()
  })
})

describe('ComputeServices in private alpha', () => {
  beforeEach(() => {
    mockOrgProjectsForCompute()
    setComputeLimitsMode('alpha')
  })

  it('shows usage without an allowance, and nothing to act on', async () => {
    renderOnPlan('pro')

    expect(await screen.findByText(/^[\d.,]+ vCPU-hrs used$/)).toBeInTheDocument()
    expect(screen.queryByText('Over your included amount')).not.toBeInTheDocument()

    await openDetails()

    expect(await screen.findByText('Included in Private alpha')).toBeInTheDocument()
    expect(screen.getByText('Not metered during private alpha')).toBeInTheDocument()
    expect(screen.queryByText('Estimated overage')).not.toBeInTheDocument()
  })
})
