import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createTool } from './get-org-subscription.server'
import { NO_BILLING_ACCESS_MESSAGE } from './org-billing-output'
import type { ToolContext } from './types'
import { getOrgSubscription } from '@/data/subscriptions/org-subscription-query'

vi.mock('@/data/subscriptions/org-subscription-query', () => ({ getOrgSubscription: vi.fn() }))

const executeOptions = { toolCallId: 'test', messages: [], context: {} }
const ctx: ToolContext = {
  orgSlug: 'acme',
  authorization: 'Bearer user-token',
  aiOptInLevel: 'disabled',
}

const run = () => (createTool(ctx).execute as any)({}, executeOptions)

describe('ai/tools/get_org_subscription', () => {
  beforeEach(() => {
    vi.mocked(getOrgSubscription).mockReset()
  })

  it('returns plan, cycle dates and spend cap, and nothing about payment or project add-ons', async () => {
    vi.mocked(getOrgSubscription).mockResolvedValue({
      current_period_start: 1_764_547_200,
      current_period_end: 1_767_225_600,
      next_invoice_at: 1_767_225_600,
      usage_billing_enabled: false,
      plan: { id: 'pro', name: 'Pro' },
      addons: [{ name: 'Priority support', supabase_prod_id: 'prod_secret', price: 100 }],
      project_addons: [{ name: 'billing-prod', ref: 'abcdefghijklmnopqrst', addons: [] }],
      payment_method_type: 'card',
      billing_via_partner: false,
      customer_balance: 4200,
    })

    const result = await run()

    expect(result).toEqual({
      status: 'ok',
      plan: { id: 'pro', name: 'Pro' },
      billingCycle: { start: '2025-12-01T00:00:00.000Z', end: '2026-01-01T00:00:00.000Z' },
      nextInvoiceAt: '2026-01-01T00:00:00.000Z',
      spendCapEnabled: true,
      billedThroughPartner: false,
      addOnNames: ['Priority support'],
    })
    expect(JSON.stringify(result)).not.toMatch(/card|billing-prod|prod_secret|4200/)
  })

  it('returns a clear message and no data when the user cannot read billing', async () => {
    vi.mocked(getOrgSubscription).mockRejectedValue({ code: 403 })

    await expect(run()).resolves.toEqual({
      status: 'no_billing_access',
      message: NO_BILLING_ACCESS_MESSAGE,
    })
  })
})
