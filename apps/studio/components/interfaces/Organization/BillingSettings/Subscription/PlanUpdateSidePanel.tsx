import { getRouteApi } from '@tanstack/react-router'
import { useDebounce } from '@uidotdev/usehooks'
import { useFlag } from 'common'
import { isEqual } from 'lodash'
import { useCallback, useEffect, useEffectEvent, useMemo, useState } from 'react'
import { plans as subscriptionsPlans } from 'shared-data/plans'

import { UPGRADED_FROM_PLAN_IDS, type UpgradedFromPlanId } from '../useOrgSettingsPanel'
import { CancellationFlow } from './CancellationFlow'
import { PlanCards } from './PlanCards'
import { PlanUpdateFullScreenShell } from './PlanUpdatePanelShell'
import { PlanUpgradeSuccessView } from './PlanUpgradeSuccessView'
import { SubscriptionPlanUpdateView } from './SubscriptionPlanUpdateView'
import UpgradeSurveyModal from './UpgradeModal'
import { STRIPE_PROJECTS_DOCS_URL } from '@/components/interfaces/Billing/Payment/PaymentMethods/StripePaymentConnection'
import type { PlanChangeType } from '@/components/interfaces/Billing/Subscription/Subscription.utils'
import PartnerManagedResource from '@/components/ui/PartnerManagedResource'
import { isPartnerBillingOrganization } from '@/data/organizations/managed-by-utils'
import { useOrganizationBillingSubscriptionPreview } from '@/data/organizations/organization-billing-subscription-preview'
import { useOrganizationQuery } from '@/data/organizations/organization-query'
import type { Organization } from '@/data/organizations/organizations-query'
import type { CustomerAddress, CustomerTaxId } from '@/data/organizations/types'
import { useOrgProjectsInfiniteQuery } from '@/data/projects/org-projects-infinite-query'
import { useOrgPlansQuery } from '@/data/subscriptions/org-plans-query'
import { useOrgSubscriptionQuery } from '@/data/subscriptions/org-subscription-query'
import type { OrgPlan } from '@/data/subscriptions/types'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useOrganizationSlug } from '@/hooks/misc/routeParams'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { MANAGED_BY } from '@/lib/constants/infrastructure'
import { useTrack } from '@/lib/telemetry/track'

const getPartnerManagedResourceCta = (selectedOrganization: Organization) => {
  if (selectedOrganization.managed_by === MANAGED_BY.VERCEL_MARKETPLACE) {
    return {
      installationId: selectedOrganization?.partner_id,
      path: '/settings',
      message: 'Change plan on Vercel Marketplace',
    }
  }
  if (selectedOrganization.managed_by === MANAGED_BY.AWS_MARKETPLACE) {
    return {
      organizationSlug: selectedOrganization?.slug,
    }
  }
}

const PartnerManagedPlanNotice = ({
  organization,
  isStripeManaged,
  isPartnerBilled,
  stripeProjectsUpgradeCommand,
}: {
  organization: Organization | undefined
  isStripeManaged: boolean
  isPartnerBilled: boolean
  stripeProjectsUpgradeCommand: string
}) => {
  if (!organization) return null

  if (isStripeManaged) {
    return (
      <PartnerManagedResource
        managedBy={MANAGED_BY.STRIPE_PROJECTS}
        resource="Organization plans"
        title="Organization plans are managed through Stripe."
        details={
          <>
            Run <code>{stripeProjectsUpgradeCommand}</code> in your project directory.
          </>
        }
        cta={{
          overrideUrl: `${STRIPE_PROJECTS_DOCS_URL}#upgrade-a-service-tier`,
          message: 'Stripe Projects docs',
        }}
      />
    )
  }

  if (isPartnerBilled) {
    return (
      <PartnerManagedResource
        managedBy={organization.managed_by}
        resource="Organization plans"
        cta={getPartnerManagedResourceCta(organization)}
      />
    )
  }

  return null
}

const getStripeProjectsUpgradeCommand = (planId: string | null | undefined) => {
  const currentTier = planId ?? 'free'
  const action = currentTier === 'team' ? 'downgrade' : 'upgrade'
  return `stripe projects ${action} supabase/${currentTier}`
}

const routeApi = getRouteApi('/_app/org/$slug/billing')
const { useQueryStates } = createQueryHooks(routeApi.id)

/**
 * Sends the panel opened event once per open. On a page load that lands on the panel, the
 * organization resolves after the panel is visible, so the event waits for its plan.
 */
const useTrackPanelOpened = (isOpen: boolean, currentPlan: string | undefined) => {
  const track = useTrack()
  const source = routeApi.useSearch({ select: (search) => search.source })

  const onOpened = useEffectEvent(() => {
    track('studio_pricing_side_panel_opened', { currentPlan, origin: source })
  })

  const isReady = isOpen && currentPlan !== undefined
  useEffect(() => {
    if (isReady) onOpened()
  }, [isReady])
}

const parseUpgradedFromPlanId = (planId: string | undefined): UpgradedFromPlanId | undefined =>
  UPGRADED_FROM_PLAN_IDS.find((id) => id === planId)

export const PlanUpdateSidePanel = () => {
  const slug = useOrganizationSlug()
  const { data: selectedOrganization } = useSelectedOrganizationQuery()
  const isPartnerBilledOrganization = isPartnerBillingOrganization(
    selectedOrganization?.billing_partner
  )
  const isStripeManagedOrganization =
    selectedOrganization?.managed_by === MANAGED_BY.STRIPE_PROJECTS

  const [showUpgradeSurvey, setShowUpgradeSurvey] = useState(false)
  const [selectedTier, setSelectedTier] = useState<'tier_free' | 'tier_pro' | 'tier_team'>()
  /** The plan the organization was on when the user picked a new one. */
  const [planIdBeforeChange, setPlanIdBeforeChange] = useState<string>()
  const [latestAddress, setLatestAddress] = useState<CustomerAddress>()
  const [latestTaxId, setLatestTaxId] = useState<CustomerTaxId | null>()
  const [useAsDefaultBillingAddress, setUseAsDefaultBillingAddress] = useState(true)

  const billingAddress = useAsDefaultBillingAddress ? latestAddress : undefined
  const billingTaxId = useAsDefaultBillingAddress ? latestTaxId : null
  const debouncedAddress = useDebounce(billingAddress, 1000)
  const debouncedTaxId = useDebounce(billingTaxId, 1000)
  // Until the debounce settles the preview prices an older address than the one on screen,
  // and submitting would charge an amount the customer never reviewed.
  const isBillingPreviewPending =
    !isEqual(billingAddress, debouncedAddress) || !isEqual(billingTaxId, debouncedTaxId)

  const handleAddressChange = useCallback(
    (address: CustomerAddress | null) => setLatestAddress(address ?? undefined),
    []
  )

  const handleTaxIdChange = useCallback((taxId: CustomerTaxId | null) => setLatestTaxId(taxId), [])

  const handleUseAsDefaultBillingAddressChange = useCallback(
    (useAsDefault: boolean) => setUseAsDefaultBillingAddress(useAsDefault),
    []
  )

  const { can: canUpdateSubscription } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_WRITE
  )
  const { can: canReadSubscription } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_READ
  )
  const projectUpdateDisabled = useFlag('disableProjectCreationAndUpdate')

  const [{ panel, source, upgradedFrom: upgradedFromPlanId }, setPlanQuery] = useQueryStates([
    'panel',
    'source',
    'upgradedFrom',
  ])
  const visible = panel === 'subscriptionPlan'
  const isUpgradeComplete = panel === 'planUpgraded'
  // Panel was already open when the page loaded (deep link), so skip the entry animation delay
  const [isOpenedViaUrl] = useState(visible)

  const contentDelay = isOpenedViaUrl ? 0.4 : 0.15

  const { data: orgProjectsData } = useOrgProjectsInfiniteQuery(
    { slug },
    { enabled: visible || isUpgradeComplete }
  )
  const orgProjects =
    useMemo(
      () => orgProjectsData?.pages.flatMap((page) => page.projects),
      [orgProjectsData?.pages]
    ) || []

  const { data } = useOrganizationQuery({ slug })
  const hasOrioleProjects = !!data?.has_oriole_project

  const onClose = () => {
    // Clearing `source` alongside the panel ensures a reopen from the billing page does not
    // report the previous entry point as its origin.
    void setPlanQuery(null)
  }

  const { data: subscription, isSuccess: isSuccessSubscription } = useOrgSubscriptionQuery({
    orgSlug: slug,
  })
  const { data: plans, isPending: isLoadingPlans } = useOrgPlansQuery(
    { orgSlug: slug },
    { enabled: visible }
  )

  const subscriptionPreviewData = useOrganizationBillingSubscriptionPreview({
    tier: selectedTier,
    organizationSlug: slug,
    address: debouncedAddress,
    taxId: debouncedTaxId ?? undefined,
  })

  const availablePlans: readonly OrgPlan[] = plans?.plans ?? []

  useTrackPanelOpened(visible, selectedOrganization?.plan.name)

  useEffect(() => {
    if (visible) {
      setSelectedTier(undefined)
      setLatestAddress(undefined)
      setLatestTaxId(undefined)
      setUseAsDefaultBillingAddress(true)
    }
  }, [visible])

  // Recorded on selection, while the subscription still reports the current plan. A successful
  // change refetches it before the success screen opens.
  const handleSelectTier = (tier: 'tier_free' | 'tier_pro' | 'tier_team') => {
    setPlanIdBeforeChange(subscription?.plan.id)
    setSelectedTier(tier)
  }

  // tier_free goes through the cancellation flow instead of the plan update view
  const isConfirmingPlanChange = selectedTier !== undefined && selectedTier !== 'tier_free'

  const planMeta = selectedTier
    ? availablePlans.find((p) => p.id === selectedTier.split('tier_')[1])
    : null

  const currentPlanMeta = {
    ...availablePlans.find((p) => p.id === subscription?.plan?.id),
    features:
      subscriptionsPlans.find((plan) => plan.id === `tier_${subscription?.plan?.id}`)?.features ||
      [],
  }

  const stripeProjectsUpgradeCommand = getStripeProjectsUpgradeCommand(
    selectedOrganization?.plan?.id ?? subscription?.plan?.id
  )

  const notice = (
    <PartnerManagedPlanNotice
      organization={selectedOrganization}
      isStripeManaged={isStripeManagedOrganization}
      isPartnerBilled={isPartnerBilledOrganization}
      stripeProjectsUpgradeCommand={stripeProjectsUpgradeCommand}
    />
  )

  // Fail closed until the subscription has loaded: unresolved plan ids look eligible. Also require
  // billing read access, since a disabled query can keep a cached isSuccess.
  const showAwsMarketplacePurchase =
    isSuccessSubscription &&
    canReadSubscription &&
    canUpdateSubscription &&
    !projectUpdateDisabled &&
    selectedOrganization?.managed_by === MANAGED_BY.SUPABASE &&
    !isPartnerBilledOrganization &&
    subscription.billing_via_partner === false &&
    !['enterprise', 'platform'].includes(subscription.plan.id)

  const planCards = (
    <PlanCards
      availablePlans={availablePlans}
      isLoadingPlans={isLoadingPlans}
      currentSubscriptionPlanId={subscription?.plan?.id}
      currentSubscriptionPlanName={subscription?.plan?.name}
      canUpdateSubscription={canUpdateSubscription}
      isPartnerBilledOrganization={isPartnerBilledOrganization}
      hasOrioleProjects={hasOrioleProjects}
      selectedOrganization={selectedOrganization}
      showAwsMarketplacePurchase={showAwsMarketplacePurchase}
      onSelectTier={handleSelectTier}
    />
  )

  const planChangeProps = {
    selectedTier,
    onClose: () => setSelectedTier(undefined),
    planMeta,
    subscriptionPreviewQueryResult: subscriptionPreviewData,
    projects: orgProjects,
    currentPlanMeta,
    onAddressChange: handleAddressChange,
    onTaxIdChange: handleTaxIdChange,
    isBillingPreviewPending,
    useAsDefaultBillingAddress,
    onUseAsDefaultBillingAddressChange: handleUseAsDefaultBillingAddressChange,
  }

  // Upgrades land on the post-upgrade screen; anything else returns to the billing page.
  const handlePlanChangeSuccess = ({ changeType }: { changeType: PlanChangeType }) => {
    if (changeType === 'upgrade') {
      void setPlanQuery({
        panel: 'planUpgraded',
        upgradedFrom: parseUpgradedFromPlanId(planIdBeforeChange),
      })
    } else {
      onClose()
    }
  }

  // Read from the refreshed subscription so the screen also survives a reload of its URL.
  const upgradedPlanId =
    subscription?.plan.id === 'pro' || subscription?.plan.id === 'team'
      ? subscription.plan.id
      : undefined

  return (
    <>
      {isUpgradeComplete && upgradedPlanId && (
        <PlanUpgradeSuccessView
          planId={upgradedPlanId}
          previousPlanId={upgradedFromPlanId}
          organizationName={selectedOrganization?.name}
          organizationSlug={slug}
          projects={orgProjects}
          isSpendCapEnabled={subscription?.usage_billing_enabled === false}
          onManageSpendCap={() => {
            void setPlanQuery({
              panel: 'costControl',
              upgradedFrom: undefined,
            })
          }}
          onClose={onClose}
        />
      )}

      {visible && (
        <PlanUpdateFullScreenShell
          organizationName={selectedOrganization?.name}
          notice={notice}
          skipOverlayFade={isOpenedViaUrl}
          contentDelay={contentDelay}
          onClose={onClose}
        >
          {planCards}
        </PlanUpdateFullScreenShell>
      )}

      <CancellationFlow
        visible={selectedTier === 'tier_free'}
        onCancel={() => setSelectedTier(undefined)}
        onDowngrade={() => setSelectedTier(undefined)}
      />

      {isConfirmingPlanChange && (
        <SubscriptionPlanUpdateView
          {...planChangeProps}
          onSuccess={handlePlanChangeSuccess}
          origin={source}
        />
      )}

      <UpgradeSurveyModal
        visible={showUpgradeSurvey}
        originalPlan={planIdBeforeChange}
        subscription={subscription}
        onClose={(success?: boolean) => {
          setShowUpgradeSurvey(false)
          if (success) onClose()
        }}
      />
    </>
  )
}
