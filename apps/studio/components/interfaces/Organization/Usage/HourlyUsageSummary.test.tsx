import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { describe, expect, it } from 'vitest'

import { HourlyUsageSummary } from './HourlyUsageSummary'
import { customRender } from '@/tests/lib/custom-render'

type Props = ComponentProps<typeof HourlyUsageSummary>

const BASE: Props = {
  product: 'Compute',
  stoppedEntity: 'Instances',
  metrics: [
    { unit: 'vCPU-hrs', used: 19, included: 8.3 },
    { unit: 'GB-hrs', used: 10, included: 16.7 },
  ],
  formatValue: (value) => value.toFixed(1),
  warningThreshold: 0.8,
  orgSlug: 'acme',
  isSpendCapEnabled: false,
  isCurrentCycle: true,
  cycleEndsAt: new Date('2026-12-01T00:00:00Z'),
  estimatedOverage: '$2.05',
  details: <p>The arithmetic</p>,
}

const renderSummary = (props: Partial<Props> = {}) =>
  customRender(<HourlyUsageSummary {...BASE} {...props} />)

describe('HourlyUsageSummary', () => {
  it('states each metric against its allowance, with the multiple once over', async () => {
    renderSummary()

    expect(await screen.findByText('19.0 of 8.3 vCPU-hrs used')).toBeInTheDocument()
    expect(screen.getByText('10.0 of 16.7 GB-hrs used')).toBeInTheDocument()
    expect(screen.getByText('2.3×')).toBeVisible()
  })

  it('names only the metric that is over', async () => {
    renderSummary()

    expect(await screen.findByText("You're 10.7 vCPU-hrs over.")).toBeInTheDocument()
  })

  it('keeps the details closed until asked', async () => {
    renderSummary()

    await screen.findByText('Compute usage')
    expect(screen.queryByText('The arithmetic')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /How this is calculated/ }))
    expect(await screen.findByText('The arithmetic')).toBeInTheDocument()
  })

  it('opens the details from "View breakdown" when the spend cap is off', async () => {
    renderSummary()

    expect(await screen.findByText('Estimated overage so far: $2.05.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'View breakdown' }))
    expect(await screen.findByText('The arithmetic')).toBeInTheDocument()
  })

  it('gives the resume date and the cost control link when the spend cap is on', async () => {
    renderSummary({ isSpendCapEnabled: true })

    expect(await screen.findByText("Instances won't resume until Dec 1.")).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Turn off spend cap' }).getAttribute('href')).toMatch(
      /\/org\/acme\/billing\?panel=costControl/
    )
    expect(screen.queryByText(/Estimated overage so far/)).not.toBeInTheDocument()
  })

  it('shows only the meters while within the allowance', async () => {
    renderSummary({
      metrics: [
        { unit: 'vCPU-hrs', used: 2, included: 8.3 },
        { unit: 'GB-hrs', used: 4, included: 16.7 },
      ],
    })

    expect(await screen.findByText('2.0 of 8.3 vCPU-hrs used')).toBeInTheDocument()
    expect(screen.queryByText(/over\.$/)).not.toBeInTheDocument()
    expect(screen.queryByText('Over your included amount')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'View breakdown' })).not.toBeInTheDocument()
  })

  it('flags an allowance that is nearly used', async () => {
    renderSummary({
      metrics: [
        { unit: 'vCPU-hrs', used: 7, included: 8.3 },
        { unit: 'GB-hrs', used: 4, included: 16.7 },
      ],
    })

    expect(await screen.findByText('Approaching your included amount')).toBeInTheDocument()
  })
})
