import { SupportCategories } from '@supabase/shared-types/out/constants'
import { Link } from '@tanstack/react-router'
import { useFlag } from 'common'
import { ExternalLinkIcon } from 'lucide-react'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { Restriction } from '../Restriction'
import { useOrgSettingsPanel } from '../useOrgSettingsPanel'
import { InitiateCancellationFlowButton } from './CancellationFlow'
import { PlanUpdateSidePanel } from './PlanUpdateSidePanel'
import { SupportLink } from '@/components/interfaces/Support/SupportLink'
import { AlertError } from '@/components/ui/AlertError'
import { InlineLinkClassName } from '@/components/ui/InlineLink'
import { NoPermission } from '@/components/ui/NoPermission'
import { useOrgSubscriptionQuery } from '@/data/subscriptions/org-subscription-query'
import { useOrganizationSlug } from '@/hooks/misc/routeParams'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { MANAGED_BY } from '@/lib/constants/infrastructure'

const COMPARE_PLANS_URL = 'https://supabase.com/pricing#compare-plans'
const AWS_MARKETPLACE_URL = 'https://supabase.com/aws-marketplace'

const Subscription = () => {
  const slug = useOrganizationSlug()
  const { setPanel } = useOrgSettingsPanel()
  const projectUpdateDisabled = useFlag('disableProjectCreationAndUpdate')
  const { data: selectedOrganization } = useSelectedOrganizationQuery()

  const { isSuccess: isPermissionsLoaded, can: canReadSubscriptions } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_READ
  )

  const {
    data: subscription,
    error,
    isPending: isLoading,
    isError,
    isSuccess,
  } = useOrgSubscriptionQuery({ orgSlug: slug }, { enabled: canReadSubscriptions })

  const currentPlan = subscription?.plan
  const planName = currentPlan?.name ?? 'Unknown'

  const canChangeTier =
    !projectUpdateDisabled && !['enterprise', 'platform'].includes(currentPlan?.id ?? '')
  const isDirectlyManaged = selectedOrganization?.managed_by === MANAGED_BY.SUPABASE
  // Fail closed until subscription succeeds: unresolved plans look like Free and
  // `billing_via_partner !== true` is true when the field is still undefined.
  // Also require billing-read: disabled queries can keep a cached isSuccess.
  const canPurchaseThroughAws =
    canReadSubscriptions &&
    isSuccess &&
    canChangeTier &&
    isDirectlyManaged &&
    subscription.billing_via_partner === false

  return (
    <>
      <PageSection orientation="horizontal">
        <div className="col-span-full">
          <Restriction />
        </div>
        <PageSectionMeta>
          <PageSectionSummary className="gap-6">
            <div className="flex flex-col gap-1">
              <PageSectionTitle>Subscription Plan</PageSectionTitle>
              <PageSectionDescription>
                Each organization has it's own subscription plan, billing cycle, payment methods and
                usage quotas.
              </PageSectionDescription>
            </div>
            <div className="flex flex-col gap-y-2">
              <p className="text-sm text-foreground-light m-0">More information</p>
              <div className="flex flex-col gap-y-1">
                <a
                  href={COMPARE_PLANS_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center space-x-2 opacity-50 transition hover:opacity-100"
                >
                  <span className="text-sm">Compare plans</span>
                  <ExternalLinkIcon size={16} strokeWidth={1.5} />
                </a>
                {canPurchaseThroughAws && (
                  <a
                    href={AWS_MARKETPLACE_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-center space-x-2 opacity-50 transition hover:opacity-100"
                  >
                    <span className="text-sm">AWS Marketplace</span>
                    <ExternalLinkIcon size={16} strokeWidth={1.5} />
                  </a>
                )}
              </div>
            </div>
          </PageSectionSummary>
        </PageSectionMeta>
        <PageSectionContent className="flex flex-col gap-6">
          {isPermissionsLoaded && !canReadSubscriptions ? (
            <NoPermission resourceText="view this organization's subscription" />
          ) : (
            <>
              {isLoading && (
                <div className="space-y-2">
                  <ShimmeringLoader />
                  <ShimmeringLoader className="w-3/4" />
                  <ShimmeringLoader className="w-1/2" />
                </div>
              )}

              {isError && <AlertError subject="Failed to retrieve subscription" error={error} />}

              {isSuccess && (
                <div className="space-y-6 w-full">
                  <div className="flex justify-between items-center">
                    <p className="text-2xl text-primary leading-none">
                      {currentPlan?.name ?? <span>Unknown</span>} <span>Plan</span>
                    </p>

                    {canChangeTier && (
                      <div className="flex space-x-2">
                        <Button
                          className="pointer-events-auto"
                          onClick={() => setPanel('subscriptionPlan')}
                        >
                          Change subscription plan
                        </Button>
                        {currentPlan && currentPlan.id !== 'free' && (
                          <InitiateCancellationFlowButton variant="danger">
                            Cancel subscription
                          </InitiateCancellationFlowButton>
                        )}
                      </div>
                    )}
                  </div>

                  {!canChangeTier && (
                    <div>
                      {projectUpdateDisabled ? (
                        <Admonition
                          type="default"
                          layout="horizontal"
                          title={`Unable to update plan from ${planName}`}
                          description="We have temporarily disabled project and subscription changes - our
                          engineers are working on a fix."
                        />
                      ) : (
                        <Admonition
                          type="default"
                          layout="horizontal"
                          title={`Unable to update plan from ${planName}`}
                          description="Please contact us if you'd like to change your plan."
                          actions={
                            <Button asChild key="contact-support">
                              <SupportLink
                                queryParams={{
                                  category: SupportCategories.SALES_ENQUIRY,
                                  subject: `Change plan away from ${planName}`,
                                }}
                              >
                                Contact support
                              </SupportLink>
                            </Button>
                          }
                        />
                      )}
                    </div>
                  )}

                  {!subscription?.usage_billing_enabled && (
                    <Admonition
                      type="default"
                      title="This organization is limited by the included usage"
                    >
                      <div className="[&>p]:leading-normal! prose text-sm">
                        Projects may become unresponsive when this organization exceeds its{' '}
                        <Link
                          to="/org/$slug/usage"
                          params={{ slug }}
                          className={InlineLinkClassName}
                        >
                          included usage quota
                        </Link>
                        . To scale seamlessly,{' '}
                        {currentPlan?.id === 'free' ? (
                          <span>upgrade to a paid plan.</span>
                        ) : (
                          <span>disable Spend Cap under the Cost Control settings.</span>
                        )}
                      </div>
                    </Admonition>
                  )}
                </div>
              )}
            </>
          )}
        </PageSectionContent>
      </PageSection>
      <PlanUpdateSidePanel />
    </>
  )
}

export default Subscription
