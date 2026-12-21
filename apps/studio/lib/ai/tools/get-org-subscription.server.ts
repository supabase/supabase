import { getAuthHeaders } from './auth-headers'
import { contract } from './get-org-subscription'
import { isBillingAccessError, NO_BILLING_ACCESS_MESSAGE } from './org-billing-output'
import { toolFromContract } from './tool-from-contract'
import type { ToolFactory } from './types'
import { getOrgSubscription } from '@/data/subscriptions/org-subscription-query'

const toIsoString = (unixSeconds: number) => new Date(unixSeconds * 1000).toISOString()

export const createTool: ToolFactory<typeof contract> = (ctx) => {
  const { orgSlug } = ctx
  const authHeaders = getAuthHeaders(ctx.authorization)

  return toolFromContract(contract, ctx, async (_input, { abortSignal }) => {
    if (!orgSlug) throw new Error('An organization is required to read the subscription')

    try {
      const subscription = await getOrgSubscription({ orgSlug }, abortSignal, authHeaders)

      return {
        status: 'ok' as const,
        plan: { id: subscription.plan.id, name: subscription.plan.name },
        billingCycle: {
          start: toIsoString(subscription.current_period_start),
          end: toIsoString(subscription.current_period_end),
        },
        nextInvoiceAt: toIsoString(subscription.next_invoice_at),
        spendCapEnabled: !subscription.usage_billing_enabled,
        billedThroughPartner: subscription.billing_via_partner,
        addOnNames: subscription.addons.map((addon) => addon.name),
      }
    } catch (error) {
      if (isBillingAccessError(error)) {
        return { status: 'no_billing_access' as const, message: NO_BILLING_ACCESS_MESSAGE }
      }
      throw error
    }
  })
}
