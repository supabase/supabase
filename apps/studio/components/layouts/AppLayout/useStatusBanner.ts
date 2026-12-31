import { useQuery } from '@tanstack/react-query'
import { LOCAL_STORAGE_KEYS } from 'common'

import { pruneDismissedKeys, selectBanner, type BannerSelection } from './StatusBanner.utils'
import { DEFAULT_STATUS_PAGE_URL } from '@/components/interfaces/Support/SupportStatus.utils'
import { statusPageQueryOptions } from '@/data/platform/status-page-query'
import { useReadReplicasQuery } from '@/data/read-replicas/replicas-query'
import { useEmergencyIncidentOverride } from '@/hooks/misc/useEmergencyIncidentOverride'
import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'
import { useUserProjectRegions } from '@/hooks/misc/useUserProjectRegions'
import {
  getDismissalKey,
  normalizeStatusPage,
  type UserRegionContext,
} from '@/lib/status-page/status-page.utils'

export type StatusBannerState =
  | { type: 'override' }
  | { type: 'hidden' }
  | { type: 'shown'; selection: BannerSelection; pageUrl: string; onDismiss?: () => void }

interface UseStatusBannerOptions {
  isDashboardOnly?: boolean
  project?: { ref: string; region: string }
}

const HIDDEN: StatusBannerState = { type: 'hidden' }

export function useStatusBanner({
  isDashboardOnly = false,
  project,
}: UseStatusBannerOptions = {}): StatusBannerState {
  const isEmergencyOverride = useEmergencyIncidentOverride()

  const statusPageOptions = statusPageQueryOptions()
  const { data } = useQuery({
    ...statusPageOptions,
    select: normalizeStatusPage,
    enabled: statusPageOptions.enabled && !isEmergencyOverride,
  })

  const items = data?.items ?? []
  const hasItems = !isEmergencyOverride && items.length > 0

  const accountRegions = useUserProjectRegions({
    enabled: !isDashboardOnly && !project && hasItems,
  })
  const { data: databases, isFetched: isDatabasesFetched } = useReadReplicasQuery(
    { projectRef: project?.ref },
    { enabled: hasItems }
  )

  const [dismissedKeys, setDismissedKeys, { isSuccess: isDismissedKeysLoaded }] =
    useLocalStorageQuery<Array<string>>(LOCAL_STORAGE_KEYS.STATUS_BANNER_DISMISSED_KEYS, [])

  if (isEmergencyOverride) return { type: 'override' }

  if (data === undefined || !isDismissedKeysLoaded) return HIDDEN

  const projectContext: UserRegionContext | undefined = project && {
    hasProjects: true,
    regions: new Set([project.region, ...(databases ?? []).map(({ region }) => region)]),
    // a slow request for the replicas must not hide a notice for the region of the project
    isComplete: databases !== undefined || !isDatabasesFetched,
  }
  const accountContext = accountRegions.status === 'resolved' ? accountRegions.context : undefined
  const user = isDashboardOnly ? null : (projectContext ?? accountContext)
  if (user === undefined) return HIDDEN

  const selection = selectBanner({
    items,
    user,
    dismissedKeys: new Set(dismissedKeys),
    nowMs: Date.now(),
  })

  if (selection === null) return HIDDEN

  if (selection.kind === 'incident') {
    return { type: 'shown', selection, pageUrl: DEFAULT_STATUS_PAGE_URL }
  }

  const onDismiss = () => {
    setDismissedKeys((prev) =>
      pruneDismissedKeys({ prev, allItems: items, add: [getDismissalKey(selection.item)] })
    )
  }

  return { type: 'shown', selection, pageUrl: DEFAULT_STATUS_PAGE_URL, onDismiss }
}
