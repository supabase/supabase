import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import { deriveSystemStatus, type SystemStatus } from './SystemStatus.utils'
import { DEFAULT_STATUS_PAGE_URL } from '@/components/interfaces/Support/SupportStatus.utils'
import { statusPageQueryOptions } from '@/data/platform/status-page-query'
import { useEmergencyIncidentOverride } from '@/hooks/misc/useEmergencyIncidentOverride'
import { useUserProjectRegions } from '@/hooks/misc/useUserProjectRegions'
import { normalizeStatusPage } from '@/lib/status-page/status-page.utils'

export type SystemStatusState =
  | { status: 'pending' }
  | { status: 'error' }
  | { status: 'success'; systemStatus: SystemStatus; pageUrl: string }

const OVERRIDE_STATUS: SystemStatus = { kind: 'override' }

/**
 * Status for the header badge, built on the same status page query, region relevance
 * and emergency override as the global status banner (`useStatusBanner`), so the two
 * never disagree about what is going on.
 */
export function useSystemStatus(): SystemStatusState {
  const isEmergencyOverride = useEmergencyIncidentOverride()

  const statusPageOptions = statusPageQueryOptions()
  const statusQuery = useQuery({
    ...statusPageOptions,
    select: normalizeStatusPage,
    enabled: statusPageOptions.enabled && !isEmergencyOverride,
  })

  const items = statusQuery.data?.items
  const userProjectRegions = useUserProjectRegions({
    enabled: !isEmergencyOverride && items !== undefined && items.length > 0,
  })

  return useMemo((): SystemStatusState => {
    if (isEmergencyOverride) {
      return { status: 'success', systemStatus: OVERRIDE_STATUS, pageUrl: DEFAULT_STATUS_PAGE_URL }
    }
    if (statusQuery.isPending) return { status: 'pending' }
    if (statusQuery.isError) return { status: 'error' }

    const { items, pageUrl } = statusQuery.data
    if (items.length === 0) {
      return { status: 'success', systemStatus: { kind: 'operational' }, pageUrl }
    }
    if (userProjectRegions.status === 'loading') return { status: 'pending' }

    return {
      status: 'success',
      systemStatus: deriveSystemStatus({ items, user: userProjectRegions.context }),
      pageUrl,
    }
  }, [
    isEmergencyOverride,
    statusQuery.isPending,
    statusQuery.isError,
    statusQuery.data,
    userProjectRegions,
  ])
}
