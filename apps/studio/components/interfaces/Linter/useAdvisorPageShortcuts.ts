import { useHotkey } from '@tanstack/react-hotkeys'
import { type AnyRouter, useNavigate } from '@tanstack/react-router'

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
  const navigate = useNavigate()

  const switchTab = (level: LINTER_LEVELS) => {
    setCurrentTab(level)
    navigate<AnyRouter, string>({
      to: '.',
      search: (prev: Record<string, unknown>) => {
        const { sort: _sort, search: _search, id: _id, ...rest } = prev
        return { ...rest, preset: level }
      },
    })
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
      navigate<AnyRouter, string>({
        to: '.',
        search: (prev: Record<string, unknown>) => {
          const { id: _id, ...rest } = prev
          return rest
        },
      })
    },
    { enabled: hasSelectedLint }
  )
}
