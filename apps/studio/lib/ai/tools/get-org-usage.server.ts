import { getAuthHeaders } from './auth-headers'
import { contract } from './get-org-usage'
import { summarizeOrgUsage } from './get-org-usage-output'
import { isBillingAccessError, NO_BILLING_ACCESS_MESSAGE } from './org-billing-output'
import { toolFromContract } from './tool-from-contract'
import type { ToolFactory } from './types'
import { getOrgUsage } from '@/data/usage/org-usage-query'

export const createTool: ToolFactory<typeof contract> = (ctx) => {
  const { orgSlug, aiOptInLevel } = ctx
  const authHeaders = getAuthHeaders(ctx.authorization)

  return toolFromContract(contract, ctx, async (input, { abortSignal }) => {
    if (!orgSlug) throw new Error('An organization is required to read usage')

    try {
      const response = await getOrgUsage(
        {
          orgSlug,
          projectRef: input.projectRef,
          start: input.start ? new Date(input.start) : undefined,
          end: input.end ? new Date(input.end) : undefined,
        },
        abortSignal,
        authHeaders
      )
      return summarizeOrgUsage(response, input, aiOptInLevel)
    } catch (error) {
      if (isBillingAccessError(error)) {
        return { status: 'no_billing_access' as const, message: NO_BILLING_ACCESS_MESSAGE }
      }
      throw error
    }
  })
}
