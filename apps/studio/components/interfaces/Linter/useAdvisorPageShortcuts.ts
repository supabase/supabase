import { useHotkey } from '@tanstack/react-hotkeys'
import { useRouter } from 'next/router'

import { LINTER_LEVELS } from './Linter.constants'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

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
  const router = useRouter()

  const switchTab = (level: LINTER_LEVELS) => {
    setCurrentTab(level)
    const { sort, search, id, ...rest } = router.query
    router.push({ ...router, query: { ...rest, preset: level } })
  }

  useHotkey(appHotkeys['advisors-page.tab-errors'], () => switchTab(LINTER_LEVELS.ERROR))
  useHotkey(appHotkeys['advisors-page.tab-warnings'], () => switchTab(LINTER_LEVELS.WARN))
  useHotkey(appHotkeys['advisors-page.tab-info'], () => switchTab(LINTER_LEVELS.INFO))

  useHotkey(appHotkeys['advisors-page.refresh'], refetch, {
    enabled: !isRefreshDisabled,
    meta: { name: 'Refresh advisor' },
  })

  useHotkey(
    appHotkeys['advisors-page.close-detail'],
    () => {
      const { id, ...rest } = router.query
      router.push({ query: rest })
    },
    { enabled: hasSelectedLint }
  )
}
