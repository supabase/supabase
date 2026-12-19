import { getRouteApi } from '@tanstack/react-router'
import { plans as subscriptionsPlans } from 'shared-data/plans'

import { AwsMarketplacePurchaseCallout } from './AwsMarketplacePurchaseCallout'
import { EnterpriseCard } from './EnterpriseCard'
import { PlanCard } from './PlanCard'
import { getLiftedSide } from './PlanCards.utils'
import { getPlanChangeType } from '@/components/interfaces/Billing/Subscription/Subscription.utils'
import type { Organization } from '@/data/organizations/organizations-query'
import type { OrgPlan, PlanId } from '@/data/subscriptions/types'
import { useTrack } from '@/lib/telemetry/track'

export interface PlanCardsProps {
  availablePlans: readonly OrgPlan[]
  isLoadingPlans: boolean
  currentSubscriptionPlanId: PlanId | undefined
  currentSubscriptionPlanName: string | undefined
  canUpdateSubscription: boolean
  isPartnerBilledOrganization: boolean
  hasOrioleProjects: boolean
  selectedOrganization: Organization | undefined
  showAwsMarketplacePurchase?: boolean
  onSelectTier: (tier: 'tier_free' | 'tier_pro' | 'tier_team') => void
}

const routeApi = getRouteApi('/_app/org/$slug/billing')

export function PlanCards({
  availablePlans,
  isLoadingPlans,
  currentSubscriptionPlanId,
  currentSubscriptionPlanName,
  canUpdateSubscription,
  isPartnerBilledOrganization,
  hasOrioleProjects,
  selectedOrganization,
  showAwsMarketplacePurchase = false,
  onSelectTier,
}: PlanCardsProps) {
  const source = routeApi.useSearch({ select: (search) => search.source })
  const track = useTrack()

  const currentPlanIndex = subscriptionsPlans.findIndex(
    (plan) => plan.planId === currentSubscriptionPlanId
  )

  return (
    <div className="w-full py-6 grid grid-cols-12 gap-3 xl:gap-x-0">
      {subscriptionsPlans.map((plan, index) => {
        const planMeta = availablePlans.find((p) => p.id === plan.id.split('tier_')[1])
        const price = planMeta?.price ?? 0
        const isDowngradeOption =
          getPlanChangeType(currentSubscriptionPlanId, plan?.planId) === 'downgrade'
        const isCurrentPlan = index === currentPlanIndex
        const liftedSide = getLiftedSide({ index, liftedIndex: currentPlanIndex })

        const shouldHighlight = source === 'log-drains-empty-state' && plan.id === 'tier_pro'

        if (plan.id === 'tier_enterprise') {
          return (
            <EnterpriseCard
              key={plan.id}
              plan={plan}
              isCurrentPlan={isCurrentPlan}
              liftedSide={liftedSide}
              origin={source}
            />
          )
        }

        return (
          <PlanCard
            key={plan.id}
            plan={plan}
            price={price}
            isCurrentPlan={isCurrentPlan}
            liftedSide={liftedSide}
            isDowngradeOption={isDowngradeOption}
            isLoadingPlans={isLoadingPlans}
            canUpdateSubscription={canUpdateSubscription}
            isPartnerBilledOrganization={isPartnerBilledOrganization}
            hasOrioleProjects={hasOrioleProjects}
            currentSubscriptionPlanId={currentSubscriptionPlanId}
            managedBy={selectedOrganization?.managed_by}
            shouldHighlight={shouldHighlight}
            onSelectTier={() => onSelectTier(plan.id as 'tier_free' | 'tier_pro' | 'tier_team')}
            onTrackCtaClick={() =>
              track('studio_pricing_plan_cta_clicked', {
                selectedPlan: plan.name,
                currentPlan: currentSubscriptionPlanName,
                origin: source,
              })
            }
          />
        )
      })}
      {showAwsMarketplacePurchase && (
        <div className="col-span-12">
          <AwsMarketplacePurchaseCallout />
        </div>
      )}
    </div>
  )
}
