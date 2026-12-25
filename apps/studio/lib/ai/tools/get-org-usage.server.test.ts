import { HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { createTool } from './get-org-usage.server'
import { NO_BILLING_ACCESS_MESSAGE } from './org-billing-output'
import type { ToolContext } from './types'
import type { OrgUsageResponse } from '@/data/usage/org-usage-query'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

const executeOptions = { toolCallId: 'test', messages: [], context: {} }
const ctx: ToolContext = {
  orgSlug: 'acme',
  authorization: 'Bearer user-token',
  aiOptInLevel: 'disabled',
}

const run = (input: object, toolCtx: ToolContext = ctx) =>
  (createTool(toolCtx).execute as any)(input, executeOptions)

const emptyUsage: OrgUsageResponse = { usage_billing_enabled: true, usages: [] }

function mockUsage(response: Parameters<typeof HttpResponse.json<OrgUsageResponse>>[0] | number) {
  const requests: Request[] = []
  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/usage',
    response: ({ request }) => {
      requests.push(request)
      return typeof response === 'number'
        ? HttpResponse.json<APIErrorBody>({ message: 'failed' }, { status: response })
        : HttpResponse.json<OrgUsageResponse>(response)
    },
  })
  return requests
}

describe('ai/tools/get_org_usage', () => {
  it("reads the verified organization with the user's own credentials", async () => {
    const requests = mockUsage(emptyUsage)

    await run({
      start: '2026-12-01T00:00:00.000Z',
      end: '2026-12-31T00:00:00.000Z',
      projectRef: 'abcdefghijklmnopqrst',
    })

    expect(requests).toHaveLength(1)
    const url = new URL(requests[0].url)
    expect(url.pathname).toMatch(/\/platform\/organizations\/acme\/usage$/)
    expect(Object.fromEntries(url.searchParams)).toEqual({
      project_ref: 'abcdefghijklmnopqrst',
      start: '2026-12-01T00:00:00.000Z',
      end: '2026-12-31T00:00:00.000Z',
    })
    expect(requests[0].headers.get('authorization')).toBe('Bearer user-token')
  })

  it('returns a clear message and no data when the user cannot read billing', async () => {
    mockUsage(403)

    await expect(run({})).resolves.toEqual({
      status: 'no_billing_access',
      message: NO_BILLING_ACCESS_MESSAGE,
    })
  })

  it('does not hide other failures as missing access', async () => {
    mockUsage(500)

    await expect(run({})).rejects.toMatchObject({ code: 500 })
  })

  it('refuses to run without an organization', async () => {
    const requests = mockUsage(emptyUsage)

    await expect(run({}, { ...ctx, orgSlug: undefined })).rejects.toThrow(
      'organization is required'
    )
    expect(requests).toHaveLength(0)
  })
})
