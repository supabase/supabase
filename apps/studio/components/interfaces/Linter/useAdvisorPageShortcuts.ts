import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const { useSetQueryState } = createQueryHooks()

interface UseAdvisorPageShortcutsParams {
  refetch: () => void
  hasSelectedLint: boolean
  isRefreshDisabled: boolean
}

export function useAdvisorPageShortcuts({
  refetch,
  hasSelectedLint,
  isRefreshDisabled,
}: UseAdvisorPageShortcutsParams) {
  const setSelectedLint = useSetQueryState('id', { history: 'push' })

  useShortcut(SHORTCUT_IDS.ADVISORS_REFRESH, refetch, {
    enabled: !isRefreshDisabled,
    label: 'Refresh advisor',
  })

  useShortcut(
    SHORTCUT_IDS.ADVISORS_CLOSE_DETAIL,
    () => {
      void setSelectedLint(null)
    },
    { enabled: hasSelectedLint }
  )
}
