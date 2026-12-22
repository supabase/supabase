import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createTool } from './get-org-usage.server'
import { NO_BILLING_ACCESS_MESSAGE } from './org-billing-output'
import type { ToolContext } from './types'
import { getOrgUsage } from '@/data/usage/org-usage-query'

vi.mock('@/data/usage/org-usage-query', () => ({ getOrgUsage: vi.fn() }))

const executeOptions = { toolCallId: 'test', messages: [], context: {} }
const ctx: ToolContext = {
  orgSlug: 'acme',
  authorization: 'Bearer user-token',
  aiOptInLevel: 'disabled',
}

const run = (input: object, toolCtx: ToolContext = ctx) =>
  (createTool(toolCtx).execute as any)(input, executeOptions)

describe('ai/tools/get_org_usage', () => {
  beforeEach(() => {
    vi.mocked(getOrgUsage).mockReset()
    vi.mocked(getOrgUsage).mockResolvedValue({ usage_billing_enabled: true, usages: [] })
  })

  it("reads the verified organization with the user's own credentials", async () => {
    await run({
      start: '2026-12-01T00:00:00.000Z',
      end: '2026-12-31T00:00:00.000Z',
      projectRef: 'abcdefghijklmnopqrst',
    })

    expect(getOrgUsage).toHaveBeenCalledWith(
      {
        orgSlug: 'acme',
        projectRef: 'abcdefghijklmnopqrst',
        start: new Date('2026-12-01T00:00:00.000Z'),
        end: new Date('2026-12-31T00:00:00.000Z'),
      },
      undefined,
      { Authorization: 'Bearer user-token' }
    )
  })

  it("reads usage under the organization's opt-in level", async () => {
    vi.mocked(getOrgUsage).mockResolvedValue({
      usage_billing_enabled: true,
      usages: [
        {
          metric: 'EGRESS',
          usage: 4,
          usage_original: 4,
          cost: 0,
          unit_price_desc: '$0.09 per GB',
          available_in_plan: true,
          unlimited: false,
          capped: false,
          pricing_strategy: 'UNIT',
          project_allocations: [{ ref: 'abcdefghijklmnopqrst', name: 'billing-prod', usage: 4 }],
        },
      ],
    })

    const withoutAccess = await run({})
    const withAccess = await run({}, { ...ctx, aiOptInLevel: 'schema_and_log' })

    expect(withoutAccess).toMatchObject({ projectBreakdown: 'requires_opt_in' })
    expect(JSON.stringify(withoutAccess)).not.toContain('billing-prod')
    expect(withAccess).toMatchObject({
      projectBreakdown: 'included',
      metrics: [{ projects: [{ name: 'billing-prod', share: 1 }] }],
    })
  })

  it('returns a clear message and no data when the user cannot read billing', async () => {
    vi.mocked(getOrgUsage).mockRejectedValue({ code: 403, message: 'forbidden' })

    await expect(run({})).resolves.toEqual({
      status: 'no_billing_access',
      message: NO_BILLING_ACCESS_MESSAGE,
    })
  })

  it('does not hide other failures as missing access', async () => {
    vi.mocked(getOrgUsage).mockRejectedValue({ code: 500, message: 'boom' })

    await expect(run({})).rejects.toMatchObject({ code: 500 })
  })

  it('refuses to run without an organization', async () => {
    await expect(run({}, { ...ctx, orgSlug: undefined })).rejects.toThrow(
      'organization is required'
    )
    expect(getOrgUsage).not.toHaveBeenCalled()
  })
})
