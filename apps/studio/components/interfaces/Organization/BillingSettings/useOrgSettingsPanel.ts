import { getRouteApi } from '@tanstack/react-router'
import { useCallback, useMemo } from 'react'

import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'

export const ORG_SETTINGS_PANEL_KEYS = ['subscriptionPlan', 'planUpgraded', 'costControl'] as const
export type OrgSettingsPanelKey = (typeof ORG_SETTINGS_PANEL_KEYS)[number]

export const UPGRADED_FROM_PLAN_IDS = ['free', 'pro'] as const
export type UpgradedFromPlanId = (typeof UPGRADED_FROM_PLAN_IDS)[number]

const routeApi = getRouteApi('/_app/org/$slug/billing')

export const useOrgSettingsPanel = () => {
  const updateSearch = useUpdateSearch('/_app/org/$slug/billing')
  const panel = routeApi.useSearch({ select: (search) => search.panel ?? null })

  const setPanel = useCallback(
    (nextPanel: OrgSettingsPanelKey | null) => {
      void updateSearch({ panel: nextPanel ?? undefined })
    },
    [updateSearch]
  )

  return useMemo(() => ({ panel, setPanel }), [panel, setPanel])
}
