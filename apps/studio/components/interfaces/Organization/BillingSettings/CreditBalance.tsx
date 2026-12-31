import { useLocation } from '@tanstack/react-router'
import { useInView } from 'react-intersection-observer'
import { Card, CardContent, CardFooter } from 'ui'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { CreditCodeRedemption } from './CreditCodeRedemption'
import { CreditTopUp } from './CreditTopUp'
import { AlertError } from '@/components/ui/AlertError'
import { NoPermission } from '@/components/ui/NoPermission'
import { useOrgBalanceQuery } from '@/data/subscriptions/org-balance-query'
import { useOrganizationSlug } from '@/hooks/misc/routeParams'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'

const CreditBalance = () => {
  const slug = useOrganizationSlug()

  const { isSuccess: isPermissionsLoaded, can: canReadSubscriptions } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_READ
  )
  const { ref, inView } = useInView({ triggerOnce: true })
  const hasCodeParam = useLocation({
    select: (location) => !!(location.search as Record<string, unknown>).code,
  })

  // Endpoint is expensive, so we only load it if it's in view. A `code` param needs the result
  // (partner billing check) before the redeem dialog can mount and auto-open, even if off-screen.
  const {
    data: balanceData,
    error: balanceError,
    isPending: isBalanceLoading,
    isError: isBalanceError,
    isSuccess: isBalanceSuccess,
  } = useOrgBalanceQuery(
    { orgSlug: slug },
    { enabled: canReadSubscriptions && (inView || hasCodeParam) }
  )

  const combinedCreditBalanceCents = balanceData?.total_balance_cents ?? 0
  const combinedCreditBalance = combinedCreditBalanceCents / 100
  const hasCredits = combinedCreditBalanceCents > 0
  const hasDebt = combinedCreditBalanceCents < 0
  const balance = Math.abs(combinedCreditBalance).toFixed(2)

  return (
    <PageSection ref={ref} orientation="horizontal">
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Credit Balance</PageSectionTitle>
          <PageSectionDescription className="space-y-2">
            <p>
              Credits will be applied to future invoices, before charging your payment method. This
              balance includes purchased credits and any prorated credits from plan changes.
            </p>
            <p>If your credits run out, your default payment method will be charged.</p>
          </PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent>
        {isPermissionsLoaded && !canReadSubscriptions ? (
          <NoPermission resourceText="view this organization's credits" />
        ) : (
          <Card>
            <CardContent>
              {isBalanceLoading && (
                <div className="flex flex-col gap-y-2">
                  <ShimmeringLoader />
                  <ShimmeringLoader className="w-3/4" />
                </div>
              )}

              {isBalanceError && (
                <AlertError
                  subject="Failed to retrieve organization customer profile"
                  error={balanceError}
                />
              )}

              {isBalanceSuccess && (
                <div className="flex w-full justify-between items-center">
                  <span>Balance</span>
                  <div className="flex items-center space-x-1">
                    {hasDebt && <h4 className="opacity-50">-</h4>}
                    <h4 className="opacity-50">$</h4>
                    <h1 className="relative">{balance}</h1>
                    {hasCredits && <h4 className="opacity-50">/credits</h4>}
                  </div>
                </div>
              )}
            </CardContent>
            {/* Wait for the balance so partner-billed orgs never mount (and auto-open) the redeem dialog */}
            {!isBalanceLoading && !balanceData?.billing_via_partner && (
              <CardFooter className="justify-end gap-x-2">
                <CreditCodeRedemption slug={slug} />
                <CreditTopUp slug={slug} />
              </CardFooter>
            )}
          </Card>
        )}
      </PageSectionContent>
    </PageSection>
  )
}

export default CreditBalance
