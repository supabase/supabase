import { useParams } from 'common'

import { useHasSnippets } from './useHasSnippets'
import { useExplorerPreferences } from '@/components/interfaces/Account/Preferences/useExplorerPreferences'

/**
 * Where Explorer opens in the current project: the user's choice if they made one,
 * otherwise a SQL query when the project already has snippets, so people coming from the
 * SQL Editor land somewhere familiar.
 */
export const useExplorerHome = () => {
  const { ref } = useParams()
  const preferences = useExplorerPreferences()
  const hasChosenHome = preferences.home !== undefined

  const { hasSnippets, isSettled } = useHasSnippets({
    enabled: preferences.isReady && !hasChosenHome,
  })

  // Outside a project there are no snippets to check, so the start page is the default
  const isReady = preferences.isReady && (hasChosenHome || ref === undefined || isSettled)
  const home = preferences.home ?? (hasSnippets ? 'query' : 'home')

  return {
    home,
    isReady,
    hasCompletedOnboarding: preferences.hasCompletedOnboarding,
    setHome: preferences.setHome,
  }
}
