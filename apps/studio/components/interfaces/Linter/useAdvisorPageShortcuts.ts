import { LINTER_LEVELS } from './Linter.constants'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

interface UseAdvisorPageShortcutsParams {
  setCurrentTab: (level: LINTER_LEVELS) => void
  refetch: () => void
  hasSelectedLint: boolean
  isRefreshDisabled: boolean
}

export function useAdvisorPageShortcuts({
  setCurrentTab,
  refetch,
  hasSelectedLint,
  isRefreshDisabled,
}: UseAdvisorPageShortcutsParams) {
  const updateSearch = useUpdateSearch()

  const switchTab = (level: LINTER_LEVELS) => {
    setCurrentTab(level)
    void updateSearch(
      (prev) => {
        const { sort: _sort, search: _search, id: _id, ...rest } = prev
        return { ...rest, preset: level }
      },
      { replace: false }
    )
  }

  useShortcut(SHORTCUT_IDS.ADVISORS_TAB_ERRORS, () => switchTab(LINTER_LEVELS.ERROR))
  useShortcut(SHORTCUT_IDS.ADVISORS_TAB_WARNINGS, () => switchTab(LINTER_LEVELS.WARN))
  useShortcut(SHORTCUT_IDS.ADVISORS_TAB_INFO, () => switchTab(LINTER_LEVELS.INFO))

  useShortcut(SHORTCUT_IDS.ADVISORS_REFRESH, refetch, {
    enabled: !isRefreshDisabled,
    label: 'Refresh advisor',
  })

  useShortcut(
    SHORTCUT_IDS.ADVISORS_CLOSE_DETAIL,
    () => {
      void updateSearch({ id: undefined }, { replace: false })
    },
    { enabled: hasSelectedLint }
  )
}
