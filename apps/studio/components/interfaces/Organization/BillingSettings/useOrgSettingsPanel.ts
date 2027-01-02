import { useMemo } from 'react'

import { createQueryHooks } from '@/hooks/misc/createQueryHooks'

export const ORG_SETTINGS_PANEL_KEYS = ['subscriptionPlan', 'planUpgraded', 'costControl'] as const

export const UPGRADED_FROM_PLAN_IDS = ['free', 'pro'] as const
export type UpgradedFromPlanId = (typeof UPGRADED_FROM_PLAN_IDS)[number]

const { useQueryState } = createQueryHooks('/_app/org/$slug/billing')

export const useOrgSettingsPanel = () => {
  const [panel = null, setPanel] = useQueryState('panel')

  return useMemo(() => ({ panel, setPanel }), [panel, setPanel])
}
