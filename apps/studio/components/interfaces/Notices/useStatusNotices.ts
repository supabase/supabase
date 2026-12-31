import type { Notice } from './NoticeBadge'
import { getBannerDescription } from '@/components/layouts/AppLayout/StatusBanner'
import { getBannerCopy } from '@/components/layouts/AppLayout/StatusBanner.utils'
import { useStatusBanner } from '@/components/layouts/AppLayout/useStatusBanner'
import { useRoutePattern } from '@/hooks/misc/useRoutePattern'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

export const useStatusNotices = (): Notice[] => {
  const { data: project } = useSelectedProjectQuery()
  // team, usage and billing do not use a project, so only a dashboard problem reaches them
  const isDashboardOnly = useRoutePattern().startsWith('/org/$slug/')
  const state = useStatusBanner({ isDashboardOnly, project })
  if (state.type !== 'shown') return []

  const { selection, pageUrl, onDismiss } = state
  if (selection.kind === 'incident') {
    return selection.items.map(({ id, name, lastUpdateMessage }) => ({
      id,
      variant: 'warning',
      title: name,
      description: lastUpdateMessage ?? 'Follow the status page for updates.',
      action: { label: 'View status', href: pageUrl },
    }))
  }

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
