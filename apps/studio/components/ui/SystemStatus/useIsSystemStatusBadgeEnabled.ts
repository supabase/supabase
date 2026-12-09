import { useFlag } from 'common'

import { IS_PLATFORM } from '@/lib/constants'
import { useStatusPageMock } from '@/lib/status-page/status-page-mock'

/**
 * Whether the header shows the system status badge: rolled out with the
 * `enableSystemStatusBadge` flag, and always on while the dev toolbar mocks the
 * status page so every state can be checked locally.
 */
export function useIsSystemStatusBadgeEnabled(): boolean {
  const isFlagEnabled = useFlag('enableSystemStatusBadge')
  const statusPageMock = useStatusPageMock()
  return IS_PLATFORM && (isFlagEnabled === true || statusPageMock !== null)
}
