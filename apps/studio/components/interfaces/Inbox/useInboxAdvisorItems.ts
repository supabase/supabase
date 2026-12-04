import { useParams } from 'common'

import {
  createAdvisorLintItems,
  createAdvisorNotificationItems,
  sortAdvisorItems,
} from '@/components/ui/AdvisorPanel/AdvisorPanel.utils'
import { useAdvisorSignals } from '@/components/ui/AdvisorPanel/useAdvisorSignals'
import { useProjectLintsQuery } from '@/data/lint/lint-query'
import { useNotificationsV2Query } from '@/data/notifications/notifications-v2-query'
import { IS_PLATFORM } from '@/lib/constants'

/**
 * What the Advisor panel lists, for the inbox: the open project's issues and the account's
 * notifications.
 */
export function useInboxAdvisorItems() {
  const { ref: projectRef } = useParams()

  const { data: lints } = useProjectLintsQuery({ projectRef })
  const { data: signals } = useAdvisorSignals({ projectRef })
  const { data: notificationsData } = useNotificationsV2Query(
    { filters: {}, limit: 20 },
    { enabled: IS_PLATFORM }
  )

  // Informational lints are suggestions, not something to act on from an inbox.
  const actionableLints = createAdvisorLintItems(lints).filter((lint) => lint.severity !== 'info')
  const issues = sortAdvisorItems([...actionableLints, ...signals])

  const notifications = sortAdvisorItems(
    createAdvisorNotificationItems(notificationsData?.pages.flatMap((page) => page) ?? [])
  )

  return { issues, notifications }
}
