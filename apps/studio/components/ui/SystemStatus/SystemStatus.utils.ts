import { prioritizeActiveItems } from '@/components/interfaces/Support/SupportStatus.utils'
import type {
  IncidentItem,
  MaintenanceItem,
} from '@/components/layouts/AppLayout/StatusBanner.utils'
import {
  isRelevantToUser,
  type StatusItem,
  type UserRegionContext,
} from '@/lib/status-page/status-page.utils'

/**
 * What the header badge shows. `override` is the emergency incident override
 * (ConfigCat `ongoingIncident` / `NEXT_PUBLIC_ONGOING_INCIDENT`), which carries
 * no status page details.
 */
export type SystemStatus =
  | { kind: 'operational' }
  | { kind: 'override' }
  | { kind: 'incident'; incidents: Array<IncidentItem> }
  | { kind: 'maintenance'; maintenances: Array<MaintenanceItem> }

/**
 * Derives the badge status from the normalized status page items. Applies the same
 * relevance rules as the global status banner (region scope, Project Creation-only
 * items excluded) but ignores `showBanner` and banner dismissals: the badge is a
 * passive indicator, like the support form's status pill. Upcoming maintenance is
 * left to the banner, since the badge only reflects what is happening now.
 */
export function deriveSystemStatus({
  items,
  user,
}: {
  items: Array<StatusItem>
  user: UserRegionContext
}): SystemStatus {
  const relevant = items.filter(
    (item) => !item.isProjectCreationOnly && isRelevantToUser(item, user)
  )
  const active = prioritizeActiveItems(relevant)

  const incidents = active.filter((item): item is IncidentItem => item.kind === 'incident')
  if (incidents.length > 0) return { kind: 'incident', incidents }

  const maintenances = active.filter((item): item is MaintenanceItem => item.kind === 'maintenance')
  if (maintenances.length > 0) return { kind: 'maintenance', maintenances }

  return { kind: 'operational' }
}
