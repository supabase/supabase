import { NoticeBadge } from './NoticeBadge'
import { useStatusNotices } from './useStatusNotices'
import { useRoutePattern } from '@/hooks/misc/useRoutePattern'

export const StatusBadge = ({ className }: { className?: string }) => {
  const notices = useStatusNotices()
  // the Projects page shows them in its own banner
  const isProjectsPage = useRoutePattern() === '/org/$slug'
  if (notices.length === 0 || isProjectsPage) return null

  return <NoticeBadge notices={notices} label="System status" className={className} />
}
