import type { Notice } from './NoticeBadge'
import { getBannerDescription } from '@/components/layouts/AppLayout/StatusBanner'
import { getBannerCopy } from '@/components/layouts/AppLayout/StatusBanner.utils'
import { useStatusBanner } from '@/components/layouts/AppLayout/useStatusBanner'
import { useReadReplicasQuery } from '@/data/read-replicas/replicas-query'
import { useRoutePattern } from '@/hooks/misc/useRoutePattern'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import {
  isDashboardComponent,
  isRelevantToUser,
  type StatusItem,
} from '@/lib/status-page/status-page.utils'

export const useStatusNotices = (): Notice[] => {
  const state = useStatusBanner()
  const { data: project } = useSelectedProjectQuery()
  const isOrganizationSubpage = useRoutePattern().startsWith('/org/$slug/')
  const { data: databases, isPending: isDatabasesPending } = useReadReplicasQuery(
    { projectRef: project?.ref },
    { enabled: state.type === 'shown' }
  )
  if (state.type !== 'shown' || (project && isDatabasesPending)) return []

  const { selection, pageUrl, onDismiss } = state
  const isReached = (item: StatusItem) => {
    // team, usage and billing do not use a project, so only a dashboard problem reaches them
    if (isOrganizationSubpage) return item.components.some(isDashboardComponent)
    if (!project) return true
    return isRelevantToUser(item, {
      hasProjects: true,
      regions: new Set([project.region, ...(databases ?? []).map(({ region }) => region)]),
      isComplete: databases !== undefined,
    })
  }

  if (selection.kind === 'incident') {
    return selection.items.filter(isReached).map(({ id, name, lastUpdateMessage }) => ({
      id,
      variant: 'warning',
      title: name,
      description: lastUpdateMessage ?? 'Follow the status page for updates.',
      action: { label: 'View status', href: pageUrl },
    }))
  }
  if (!isReached(selection.item)) return []

  const { title, description } = getBannerCopy(selection)
  return [
    {
      id: selection.item.id,
      variant: 'note',
      title,
      description: getBannerDescription({ selection, description, pageUrl }),
      action: { label: 'View status', href: selection.item.url },
      onDismiss,
    },
  ]
}
